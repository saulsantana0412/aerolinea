-- ================================================================
-- MIGRACIÓN COMPLETA — AERO (estructura + datos base)
-- ================================================================
-- Qué hace este script, en orden:
--   1. Elimina y recrea el schema "public" desde cero (limpieza total).
--   2. Reconstruye TODA la estructura: tablas, funciones, triggers,
--      índices, RLS, políticas y grants (idéntico a backup.sql).
--   3. Inserta el set de datos BASE/CATÁLOGO ampliado:
--        · 23 países
--        · 44 ciudades  (>= 30 solicitado)
--        · 52 aeropuertos (>= 50 solicitado, con IATA y timezone reales)
--        · 5 modelos de aeronave + 5 aeronaves, cada una con su propia
--          configuración de cabina y distribución de suites distinta
--          (8, 12, 6, 10 y 16 suites respectivamente = 52 suites)
--        · 5 tipos de suite (sin cambios)
--        · 5 servicios extra (sin cambios, tal cual pediste)
--        · 120 vuelos (>= 100 solicitado), con distancia real
--          (haversine entre coordenadas), aeronave asignada según
--          su alcance real, duración, fecha_llegada y tarifa_base
--          calculadas y guardadas explícitamente (no dependen de
--          los triggers, que están desactivados durante la carga).
--   4. NO inserta usuarios, pasajeros, reservas ni pagos — esos
--      se generan por interacción real de usuarios de la app.
--   5. No toca el schema "auth" (usuarios/sesiones reales de Supabase).
--
-- CÓMO CORRERLO (elige una vía):
--
--   A) Como migración versionada con Supabase CLI (ya vinculado):
--        cp migracion_completa.sql supabase/migrations/$(date +%Y%m%d%H%M%S)_reset_completo.sql
--        supabase db push --dry-run
--        supabase db push
--
--   B) psql directo:
--        psql "postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres" -f migracion_completa.sql
--
--   C) Pegarlo entero en el SQL Editor del Dashboard de Supabase y darle Run.
--
-- ⚠️ Este script empieza con DROP SCHEMA public CASCADE — es DESTRUCTIVO
-- y borra TODO lo que haya hoy en tus tablas públicas. Haz un backup
-- antes (supabase db dump -f backup_previo.sql --linked) si el proyecto
-- tiene algo que quieras conservar.
-- ================================================================

BEGIN;

-- ---------------------------------------------------------------
-- PASO 0: reset total del schema public
-- ---------------------------------------------------------------
DROP SCHEMA IF EXISTS "public" CASCADE;
CREATE SCHEMA "public";

-- ---------------------------------------------------------------
-- PASO 1: ESTRUCTURA COMPLETA (igual a backup.sql)
-- ---------------------------------------------------------------



SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;




ALTER SCHEMA "public" OWNER TO "postgres";


CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE OR REPLACE FUNCTION "public"."actualizar_estado_reserva_pago"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE v_total NUMERIC; v_pagado NUMERIC;
BEGIN
    SELECT total INTO v_total FROM reservas WHERE id = NEW.reserva_id;
    SELECT COALESCE(SUM(monto), 0) INTO v_pagado FROM pagos WHERE reserva_id = NEW.reserva_id AND estado = 'Completado';
    IF v_pagado >= v_total THEN UPDATE reservas SET estado = 'Pagada' WHERE id = NEW.reserva_id;
    ELSE UPDATE reservas SET estado = 'Pendiente' WHERE id = NEW.reserva_id; END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."actualizar_estado_reserva_pago"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."actualizar_total_reserva"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    v_reserva_id UUID;
    v_total_suites NUMERIC;
    v_total_servicios NUMERIC;
    v_subtotal NUMERIC;
BEGIN
    -- Detectar el ID de la reserva dependiendo de dónde venga el cambio
    IF TG_TABLE_NAME = 'reservas_suite' THEN
        IF TG_OP = 'DELETE' THEN v_reserva_id := OLD.reserva_id; ELSE v_reserva_id := NEW.reserva_id; END IF;
    ELSIF TG_TABLE_NAME = 'reservas_servicios' THEN
        IF TG_OP = 'DELETE' THEN v_reserva_id := OLD.reserva_id; ELSE v_reserva_id := NEW.reserva_id; END IF;
    END IF;

    -- Calcular sumas (si son nulas, poner 0)
    SELECT COALESCE(SUM(precio_suite), 0) INTO v_total_suites FROM reservas_suite WHERE reserva_id = v_reserva_id;
    SELECT COALESCE(SUM(precio_total), 0) INTO v_total_servicios FROM reservas_servicios WHERE reserva_id = v_reserva_id;
    
    v_subtotal := v_total_suites + v_total_servicios;

    -- Actualizar la tabla de reservas
    UPDATE reservas
    SET 
        subtotal = v_subtotal,
        impuestos = v_subtotal * 0.18,
        total = v_subtotal * 1.18
    WHERE id = v_reserva_id;

    RETURN NULL;
END;
$$;


ALTER FUNCTION "public"."actualizar_total_reserva"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."calcular_fecha_llegada"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  -- Recalcular siempre que se inserte o actualice
  IF NEW.fecha_salida IS NOT NULL AND NEW.duracion_minutos IS NOT NULL THEN
    NEW.fecha_llegada := NEW.fecha_salida + (NEW.duracion_minutos || ' minutes')::INTERVAL;
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."calcular_fecha_llegada"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."es_admin"() RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN RETURN (SELECT rol_id = 1 FROM usuarios WHERE id = auth.uid()); END;
$$;


ALTER FUNCTION "public"."es_admin"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."generar_codigo_pnr"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    IF NEW.codigo_pnr IS NULL OR NEW.codigo_pnr = '' THEN NEW.codigo_pnr := UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 1, 6)); END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."generar_codigo_pnr"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."generar_numero_vuelo"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  nuevo_numero BIGINT;
BEGIN
  IF NEW.numero_vuelo IS NULL OR NEW.numero_vuelo = '' THEN
    nuevo_numero := NEXTVAL('seq_numero_vuelo');
    NEW.numero_vuelo := 'AERO-' || nuevo_numero::TEXT;
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."generar_numero_vuelo"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  INSERT INTO public.usuarios (id, rol_id, nombres, apellidos) 
  VALUES (
    new.id, 
    2, -- Rol 2: Cliente
    new.raw_user_meta_data->>'nombres', -- Extrae el nombre del JSON de Auth
    new.raw_user_meta_data->>'apellidos' -- Extrae el apellido del JSON de Auth
  );
  RETURN new;
END;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validar_capacidad_suite"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE v_capacidad INT; v_ocupacion INT;
BEGIN
    SELECT ts.capacidad INTO v_capacidad FROM reservas_suite rs JOIN suites s ON rs.suite_id = s.id JOIN tipos_suite ts ON s.tipo_suite_id = ts.id WHERE rs.id = NEW.reserva_suite_id;
    SELECT COUNT(*) INTO v_ocupacion FROM boletos WHERE reserva_suite_id = NEW.reserva_suite_id;
    IF v_ocupacion >= v_capacidad THEN RAISE EXCEPTION 'Capacidad máxima de la suite alcanzada'; END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."validar_capacidad_suite"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."aeronaves" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "matricula" character varying(20) NOT NULL,
    "modelo_id" integer NOT NULL,
    "configuracion_cabina_id" "uuid" NOT NULL
);


ALTER TABLE "public"."aeronaves" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."aeropuertos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "codigo_iata" character(3) NOT NULL,
    "nombre" character varying(100) NOT NULL,
    "ciudad_id" integer NOT NULL,
    "timezone" character varying(50) NOT NULL
);


ALTER TABLE "public"."aeropuertos" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."boletos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "reserva_suite_id" "uuid",
    "pasajero_id" "uuid",
    "tarifa_final" numeric(10,2)
);


ALTER TABLE "public"."boletos" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ciudades" (
    "id" integer NOT NULL,
    "nombre" character varying(100) NOT NULL,
    "pais_id" integer NOT NULL
);


ALTER TABLE "public"."ciudades" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."ciudades_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."ciudades_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."ciudades_id_seq" OWNED BY "public"."ciudades"."id";



CREATE TABLE IF NOT EXISTS "public"."configuraciones_cabina" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "modelo_aeronave_id" integer NOT NULL,
    "nombre" character varying(100) NOT NULL
);


ALTER TABLE "public"."configuraciones_cabina" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."modelos_aeronave" (
    "id" integer NOT NULL,
    "fabricante" character varying(50) NOT NULL,
    "modelo" character varying(50) NOT NULL
);


ALTER TABLE "public"."modelos_aeronave" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."modelos_aeronave_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."modelos_aeronave_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."modelos_aeronave_id_seq" OWNED BY "public"."modelos_aeronave"."id";



CREATE TABLE IF NOT EXISTS "public"."pagos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "reserva_id" "uuid",
    "monto" numeric(10,2) NOT NULL,
    "metodo" character varying(50),
    "estado" character varying(20) DEFAULT 'Pendiente'::character varying,
    "fecha" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "pagos_estado_check" CHECK ((("estado")::"text" = ANY ((ARRAY['Pendiente'::character varying, 'Completado'::character varying, 'Fallido'::character varying])::"text"[]))),
    CONSTRAINT "pagos_monto_check" CHECK (("monto" > (0)::numeric))
);


ALTER TABLE "public"."pagos" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."paises" (
    "id" integer NOT NULL,
    "nombre" character varying(100) NOT NULL,
    "codigo_iso" character(2)
);


ALTER TABLE "public"."paises" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."paises_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."paises_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."paises_id_seq" OWNED BY "public"."paises"."id";



CREATE TABLE IF NOT EXISTS "public"."pasajeros" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "nombres" character varying(100) NOT NULL,
    "apellidos" character varying(100) NOT NULL,
    "fecha_nacimiento" "date" NOT NULL,
    "pasaporte" character varying(50) NOT NULL,
    "nacionalidad_id" integer,
    "email_contacto" character varying(100),
    "telefono_contacto" character varying(20)
);


ALTER TABLE "public"."pasajeros" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."reservas" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "codigo_pnr" character varying(6) NOT NULL,
    "usuario_id" "uuid",
    "estado" character varying(20) DEFAULT 'Pendiente'::character varying,
    "subtotal" numeric(10,2),
    "impuestos" numeric(10,2),
    "total" numeric(10,2),
    "creado_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "reservas_estado_check" CHECK ((("estado")::"text" = ANY ((ARRAY['Pendiente'::character varying, 'Pagada'::character varying, 'Cancelada'::character varying])::"text"[])))
);


ALTER TABLE "public"."reservas" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."reservas_servicios" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "reserva_id" "uuid",
    "servicio_id" integer,
    "cantidad" integer DEFAULT 1,
    "precio_total" numeric(10,2) NOT NULL,
    CONSTRAINT "reservas_servicios_cantidad_check" CHECK (("cantidad" > 0))
);


ALTER TABLE "public"."reservas_servicios" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."reservas_suite" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "reserva_id" "uuid",
    "vuelo_id" "uuid",
    "suite_id" "uuid",
    "precio_suite" numeric(10,2),
    CONSTRAINT "reservas_suite_precio_suite_check" CHECK (("precio_suite" >= (0)::numeric))
);


ALTER TABLE "public"."reservas_suite" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."roles" (
    "id" integer NOT NULL,
    "nombre" character varying(50) NOT NULL
);


ALTER TABLE "public"."roles" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."roles_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."roles_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."roles_id_seq" OWNED BY "public"."roles"."id";



CREATE SEQUENCE IF NOT EXISTS "public"."seq_numero_vuelo"
    START WITH 700
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."seq_numero_vuelo" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."servicios_extra" (
    "id" integer NOT NULL,
    "nombre" character varying(100) NOT NULL,
    "descripcion" "text",
    "precio" numeric(10,2) NOT NULL,
    "tipo_cobro" character varying(20) DEFAULT 'Por Reserva'::character varying,
    CONSTRAINT "servicios_extra_tipo_cobro_check" CHECK ((("tipo_cobro")::"text" = ANY ((ARRAY['Por Reserva'::character varying, 'Por Pasajero'::character varying])::"text"[])))
);


ALTER TABLE "public"."servicios_extra" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."servicios_extra_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."servicios_extra_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."servicios_extra_id_seq" OWNED BY "public"."servicios_extra"."id";



CREATE TABLE IF NOT EXISTS "public"."suites" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "configuracion_id" "uuid",
    "codigo" character varying(10) NOT NULL,
    "tipo_suite_id" integer NOT NULL,
    "posicion_x" integer,
    "posicion_y" integer,
    "alto_ui" integer DEFAULT 1
);


ALTER TABLE "public"."suites" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tipos_suite" (
    "id" integer NOT NULL,
    "nombre" character varying(50) NOT NULL,
    "capacidad" integer NOT NULL,
    "precio_extra" numeric(10,2) DEFAULT 0,
    CONSTRAINT "tipos_suite_capacidad_check" CHECK (("capacidad" > 0)),
    CONSTRAINT "tipos_suite_precio_extra_check" CHECK (("precio_extra" >= (0)::numeric))
);


ALTER TABLE "public"."tipos_suite" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."tipos_suite_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."tipos_suite_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."tipos_suite_id_seq" OWNED BY "public"."tipos_suite"."id";



CREATE TABLE IF NOT EXISTS "public"."usuarios" (
    "id" "uuid" NOT NULL,
    "rol_id" integer NOT NULL,
    "telefono" character varying(20),
    "creado_at" timestamp with time zone DEFAULT "now"(),
    "nombres" character varying(100),
    "apellidos" character varying(100)
);


ALTER TABLE "public"."usuarios" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."vuelos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "numero_vuelo" character varying(10) NOT NULL,
    "origen_id" "uuid" NOT NULL,
    "destino_id" "uuid" NOT NULL,
    "aeronave_id" "uuid" NOT NULL,
    "fecha_salida" timestamp with time zone NOT NULL,
    "fecha_llegada" timestamp with time zone NOT NULL,
    "tarifa_base" numeric(10,2) NOT NULL,
    "estado" character varying(20) DEFAULT 'Programado'::character varying,
    "duracion_minutos" integer,
    CONSTRAINT "vuelos_check" CHECK (("origen_id" <> "destino_id")),
    CONSTRAINT "vuelos_check1" CHECK (("fecha_llegada" > "fecha_salida")),
    CONSTRAINT "vuelos_duracion_minutos_check" CHECK (("duracion_minutos" > 0)),
    CONSTRAINT "vuelos_estado_check" CHECK ((("estado")::"text" = ANY ((ARRAY['Programado'::character varying, 'En_Vuelo'::character varying, 'Finalizado'::character varying, 'Cancelado'::character varying])::"text"[]))),
    CONSTRAINT "vuelos_tarifa_base_check" CHECK (("tarifa_base" >= (0)::numeric))
);


ALTER TABLE "public"."vuelos" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_buscador_vuelos" AS
 SELECT "v"."id" AS "vuelo_id",
    "v"."numero_vuelo",
    "v"."fecha_salida",
    "v"."fecha_llegada",
    "v"."tarifa_base",
    "v"."estado",
    "v"."origen_id",
    "v"."destino_id",
    "ao"."codigo_iata" AS "origen_iata",
    "ao"."nombre" AS "ciudad_origen",
    "ad"."codigo_iata" AS "destino_iata",
    "ad"."nombre" AS "ciudad_destino",
    "aer"."matricula" AS "aeronave_matricula",
    "mod"."modelo"
   FROM (((("public"."vuelos" "v"
     JOIN "public"."aeropuertos" "ao" ON (("v"."origen_id" = "ao"."id")))
     JOIN "public"."aeropuertos" "ad" ON (("v"."destino_id" = "ad"."id")))
     JOIN "public"."aeronaves" "aer" ON (("v"."aeronave_id" = "aer"."id")))
     JOIN "public"."modelos_aeronave" "mod" ON (("aer"."modelo_id" = "mod"."id")));


ALTER VIEW "public"."v_buscador_vuelos" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_destinos_activos" AS
 SELECT DISTINCT "a"."id" AS "aeropuerto_id",
    "a"."codigo_iata",
    "c"."nombre" AS "ciudad",
    "p"."nombre" AS "pais"
   FROM (("public"."aeropuertos" "a"
     JOIN "public"."ciudades" "c" ON (("a"."ciudad_id" = "c"."id")))
     JOIN "public"."paises" "p" ON (("c"."pais_id" = "p"."id")))
  WHERE (("a"."id" IN ( SELECT "vuelos"."origen_id"
           FROM "public"."vuelos"
          WHERE (("vuelos"."estado")::"text" = 'Programado'::"text"))) OR ("a"."id" IN ( SELECT "vuelos"."destino_id"
           FROM "public"."vuelos"
          WHERE (("vuelos"."estado")::"text" = 'Programado'::"text"))));


ALTER VIEW "public"."v_destinos_activos" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_disponibilidad_suites" AS
 SELECT "v"."id" AS "vuelo_id",
    "s"."id" AS "suite_id",
    "s"."codigo",
    "ts"."nombre" AS "tipo_suite",
    "ts"."capacidad",
    "ts"."precio_extra",
    "s"."posicion_x",
    "s"."posicion_y",
    "s"."alto_ui",
        CASE
            WHEN ("rs"."id" IS NOT NULL) THEN 'Ocupada'::"text"
            ELSE 'Disponible'::"text"
        END AS "estado"
   FROM (((("public"."vuelos" "v"
     JOIN "public"."aeronaves" "a" ON (("v"."aeronave_id" = "a"."id")))
     JOIN "public"."suites" "s" ON (("s"."configuracion_id" = "a"."configuracion_cabina_id")))
     JOIN "public"."tipos_suite" "ts" ON (("s"."tipo_suite_id" = "ts"."id")))
     LEFT JOIN "public"."reservas_suite" "rs" ON ((("rs"."vuelo_id" = "v"."id") AND ("rs"."suite_id" = "s"."id"))));


ALTER VIEW "public"."v_disponibilidad_suites" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_pasajeros_reserva" AS
 SELECT "r"."id" AS "reserva_id",
    "r"."codigo_pnr",
    "r"."estado" AS "estado_reserva",
    "r"."total" AS "total_reserva",
    "r"."usuario_id",
    "b"."id" AS "boleto_id",
    "b"."tarifa_final",
    "p"."id" AS "pasajero_id",
    "p"."nombres",
    "p"."apellidos",
    "p"."pasaporte",
    "p"."fecha_nacimiento",
    "v"."numero_vuelo",
    "v"."fecha_salida",
    "v"."fecha_llegada",
    "ao"."codigo_iata" AS "origen_iata",
    "co"."nombre" AS "origen_ciudad",
    "ad"."codigo_iata" AS "destino_iata",
    "cd"."nombre" AS "destino_ciudad",
    "s"."codigo" AS "codigo_suite",
    "ts"."nombre" AS "nombre_tipo_suite"
   FROM (((((((((("public"."reservas" "r"
     JOIN "public"."reservas_suite" "rs" ON (("rs"."reserva_id" = "r"."id")))
     JOIN "public"."boletos" "b" ON (("b"."reserva_suite_id" = "rs"."id")))
     JOIN "public"."pasajeros" "p" ON (("b"."pasajero_id" = "p"."id")))
     JOIN "public"."vuelos" "v" ON (("rs"."vuelo_id" = "v"."id")))
     JOIN "public"."aeropuertos" "ao" ON (("v"."origen_id" = "ao"."id")))
     JOIN "public"."ciudades" "co" ON (("ao"."ciudad_id" = "co"."id")))
     JOIN "public"."aeropuertos" "ad" ON (("v"."destino_id" = "ad"."id")))
     JOIN "public"."ciudades" "cd" ON (("ad"."ciudad_id" = "cd"."id")))
     JOIN "public"."suites" "s" ON (("rs"."suite_id" = "s"."id")))
     JOIN "public"."tipos_suite" "ts" ON (("s"."tipo_suite_id" = "ts"."id")));


ALTER VIEW "public"."v_pasajeros_reserva" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_resumen_reservas" AS
SELECT
    NULL::"uuid" AS "id",
    NULL::character varying(6) AS "codigo_pnr",
    NULL::character varying(20) AS "estado",
    NULL::numeric(10,2) AS "subtotal",
    NULL::numeric(10,2) AS "impuestos",
    NULL::numeric(10,2) AS "total",
    NULL::timestamp with time zone AS "creado_at",
    NULL::"uuid" AS "usuario_id",
    NULL::bigint AS "total_boletos";


ALTER VIEW "public"."v_resumen_reservas" OWNER TO "postgres";


ALTER TABLE ONLY "public"."ciudades" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."ciudades_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."modelos_aeronave" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."modelos_aeronave_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."paises" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."paises_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."roles" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."roles_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."servicios_extra" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."servicios_extra_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."tipos_suite" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."tipos_suite_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."aeronaves"
    ADD CONSTRAINT "aeronaves_matricula_key" UNIQUE ("matricula");



ALTER TABLE ONLY "public"."aeronaves"
    ADD CONSTRAINT "aeronaves_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."aeropuertos"
    ADD CONSTRAINT "aeropuertos_codigo_iata_key" UNIQUE ("codigo_iata");



ALTER TABLE ONLY "public"."aeropuertos"
    ADD CONSTRAINT "aeropuertos_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."boletos"
    ADD CONSTRAINT "boletos_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."boletos"
    ADD CONSTRAINT "boletos_reserva_suite_id_pasajero_id_key" UNIQUE ("reserva_suite_id", "pasajero_id");



ALTER TABLE ONLY "public"."ciudades"
    ADD CONSTRAINT "ciudades_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."configuraciones_cabina"
    ADD CONSTRAINT "configuraciones_cabina_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."modelos_aeronave"
    ADD CONSTRAINT "modelos_aeronave_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."pagos"
    ADD CONSTRAINT "pagos_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."paises"
    ADD CONSTRAINT "paises_codigo_iso_key" UNIQUE ("codigo_iso");



ALTER TABLE ONLY "public"."paises"
    ADD CONSTRAINT "paises_nombre_key" UNIQUE ("nombre");



ALTER TABLE ONLY "public"."paises"
    ADD CONSTRAINT "paises_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."pasajeros"
    ADD CONSTRAINT "pasajeros_pasaporte_key" UNIQUE ("pasaporte");



ALTER TABLE ONLY "public"."pasajeros"
    ADD CONSTRAINT "pasajeros_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."reservas"
    ADD CONSTRAINT "reservas_codigo_pnr_key" UNIQUE ("codigo_pnr");



ALTER TABLE ONLY "public"."reservas"
    ADD CONSTRAINT "reservas_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."reservas_servicios"
    ADD CONSTRAINT "reservas_servicios_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."reservas_suite"
    ADD CONSTRAINT "reservas_suite_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."reservas_suite"
    ADD CONSTRAINT "reservas_suite_vuelo_id_suite_id_key" UNIQUE ("vuelo_id", "suite_id");



ALTER TABLE ONLY "public"."roles"
    ADD CONSTRAINT "roles_nombre_key" UNIQUE ("nombre");



ALTER TABLE ONLY "public"."roles"
    ADD CONSTRAINT "roles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."servicios_extra"
    ADD CONSTRAINT "servicios_extra_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."suites"
    ADD CONSTRAINT "suites_configuracion_id_codigo_key" UNIQUE ("configuracion_id", "codigo");



ALTER TABLE ONLY "public"."suites"
    ADD CONSTRAINT "suites_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tipos_suite"
    ADD CONSTRAINT "tipos_suite_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."usuarios"
    ADD CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."vuelos"
    ADD CONSTRAINT "vuelos_pkey" PRIMARY KEY ("id");



CREATE OR REPLACE VIEW "public"."v_resumen_reservas" AS
 SELECT "r"."id",
    "r"."codigo_pnr",
    "r"."estado",
    "r"."subtotal",
    "r"."impuestos",
    "r"."total",
    "r"."creado_at",
    "u"."id" AS "usuario_id",
    "count"(DISTINCT "b"."id") AS "total_boletos"
   FROM ((("public"."reservas" "r"
     LEFT JOIN "public"."usuarios" "u" ON (("r"."usuario_id" = "u"."id")))
     LEFT JOIN "public"."reservas_suite" "rs" ON (("rs"."reserva_id" = "r"."id")))
     LEFT JOIN "public"."boletos" "b" ON (("b"."reserva_suite_id" = "rs"."id")))
  GROUP BY "r"."id", "u"."id";



CREATE OR REPLACE TRIGGER "trg_actualizar_estado_reserva_pago" AFTER INSERT OR UPDATE ON "public"."pagos" FOR EACH ROW EXECUTE FUNCTION "public"."actualizar_estado_reserva_pago"();



CREATE OR REPLACE TRIGGER "trg_actualizar_total_reserva" AFTER INSERT OR DELETE OR UPDATE ON "public"."reservas_suite" FOR EACH ROW EXECUTE FUNCTION "public"."actualizar_total_reserva"();



CREATE OR REPLACE TRIGGER "trg_actualizar_total_reserva_servicios" AFTER INSERT OR DELETE OR UPDATE ON "public"."reservas_servicios" FOR EACH ROW EXECUTE FUNCTION "public"."actualizar_total_reserva"();



CREATE OR REPLACE TRIGGER "trg_calcular_fecha_llegada" BEFORE INSERT OR UPDATE ON "public"."vuelos" FOR EACH ROW EXECUTE FUNCTION "public"."calcular_fecha_llegada"();



CREATE OR REPLACE TRIGGER "trg_generar_numero_vuelo" BEFORE INSERT ON "public"."vuelos" FOR EACH ROW EXECUTE FUNCTION "public"."generar_numero_vuelo"();



CREATE OR REPLACE TRIGGER "trg_generar_pnr" BEFORE INSERT ON "public"."reservas" FOR EACH ROW EXECUTE FUNCTION "public"."generar_codigo_pnr"();



CREATE OR REPLACE TRIGGER "trg_validar_capacidad_suite" BEFORE INSERT ON "public"."boletos" FOR EACH ROW EXECUTE FUNCTION "public"."validar_capacidad_suite"();



ALTER TABLE ONLY "public"."aeronaves"
    ADD CONSTRAINT "aeronaves_configuracion_cabina_id_fkey" FOREIGN KEY ("configuracion_cabina_id") REFERENCES "public"."configuraciones_cabina"("id");



ALTER TABLE ONLY "public"."aeronaves"
    ADD CONSTRAINT "aeronaves_modelo_id_fkey" FOREIGN KEY ("modelo_id") REFERENCES "public"."modelos_aeronave"("id");



ALTER TABLE ONLY "public"."aeropuertos"
    ADD CONSTRAINT "aeropuertos_ciudad_id_fkey" FOREIGN KEY ("ciudad_id") REFERENCES "public"."ciudades"("id");



ALTER TABLE ONLY "public"."boletos"
    ADD CONSTRAINT "boletos_pasajero_id_fkey" FOREIGN KEY ("pasajero_id") REFERENCES "public"."pasajeros"("id");



ALTER TABLE ONLY "public"."boletos"
    ADD CONSTRAINT "boletos_reserva_suite_id_fkey" FOREIGN KEY ("reserva_suite_id") REFERENCES "public"."reservas_suite"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."ciudades"
    ADD CONSTRAINT "ciudades_pais_id_fkey" FOREIGN KEY ("pais_id") REFERENCES "public"."paises"("id");



ALTER TABLE ONLY "public"."configuraciones_cabina"
    ADD CONSTRAINT "configuraciones_cabina_modelo_aeronave_id_fkey" FOREIGN KEY ("modelo_aeronave_id") REFERENCES "public"."modelos_aeronave"("id");



ALTER TABLE ONLY "public"."pagos"
    ADD CONSTRAINT "pagos_reserva_id_fkey" FOREIGN KEY ("reserva_id") REFERENCES "public"."reservas"("id");



ALTER TABLE ONLY "public"."pasajeros"
    ADD CONSTRAINT "pasajeros_nacionalidad_id_fkey" FOREIGN KEY ("nacionalidad_id") REFERENCES "public"."paises"("id");



ALTER TABLE ONLY "public"."reservas_servicios"
    ADD CONSTRAINT "reservas_servicios_reserva_id_fkey" FOREIGN KEY ("reserva_id") REFERENCES "public"."reservas"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reservas_servicios"
    ADD CONSTRAINT "reservas_servicios_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "public"."servicios_extra"("id");



ALTER TABLE ONLY "public"."reservas_suite"
    ADD CONSTRAINT "reservas_suite_reserva_id_fkey" FOREIGN KEY ("reserva_id") REFERENCES "public"."reservas"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reservas_suite"
    ADD CONSTRAINT "reservas_suite_suite_id_fkey" FOREIGN KEY ("suite_id") REFERENCES "public"."suites"("id");



ALTER TABLE ONLY "public"."reservas_suite"
    ADD CONSTRAINT "reservas_suite_vuelo_id_fkey" FOREIGN KEY ("vuelo_id") REFERENCES "public"."vuelos"("id");



ALTER TABLE ONLY "public"."reservas"
    ADD CONSTRAINT "reservas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id");



ALTER TABLE ONLY "public"."suites"
    ADD CONSTRAINT "suites_configuracion_id_fkey" FOREIGN KEY ("configuracion_id") REFERENCES "public"."configuraciones_cabina"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."suites"
    ADD CONSTRAINT "suites_tipo_suite_id_fkey" FOREIGN KEY ("tipo_suite_id") REFERENCES "public"."tipos_suite"("id");



ALTER TABLE ONLY "public"."usuarios"
    ADD CONSTRAINT "usuarios_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."usuarios"
    ADD CONSTRAINT "usuarios_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "public"."roles"("id");



ALTER TABLE ONLY "public"."vuelos"
    ADD CONSTRAINT "vuelos_aeronave_id_fkey" FOREIGN KEY ("aeronave_id") REFERENCES "public"."aeronaves"("id");



ALTER TABLE ONLY "public"."vuelos"
    ADD CONSTRAINT "vuelos_destino_id_fkey" FOREIGN KEY ("destino_id") REFERENCES "public"."aeropuertos"("id");



ALTER TABLE ONLY "public"."vuelos"
    ADD CONSTRAINT "vuelos_origen_id_fkey" FOREIGN KEY ("origen_id") REFERENCES "public"."aeropuertos"("id");



CREATE POLICY "Admin vuelos" ON "public"."vuelos" USING ("public"."es_admin"()) WITH CHECK ("public"."es_admin"());



CREATE POLICY "Lectura publica vuelos" ON "public"."vuelos" FOR SELECT USING (true);



CREATE POLICY "Usuarios leen su perfil" ON "public"."usuarios" FOR SELECT USING (("auth"."uid"() = "id"));



ALTER TABLE "public"."usuarios" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."vuelos" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


REVOKE USAGE ON SCHEMA "public" FROM PUBLIC;
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";





































































































































































GRANT ALL ON TABLE "public"."aeronaves" TO "anon";
GRANT ALL ON TABLE "public"."aeronaves" TO "authenticated";



GRANT ALL ON TABLE "public"."aeropuertos" TO "anon";
GRANT ALL ON TABLE "public"."aeropuertos" TO "authenticated";



GRANT ALL ON TABLE "public"."boletos" TO "anon";
GRANT ALL ON TABLE "public"."boletos" TO "authenticated";



GRANT ALL ON TABLE "public"."ciudades" TO "anon";
GRANT ALL ON TABLE "public"."ciudades" TO "authenticated";



GRANT ALL ON SEQUENCE "public"."ciudades_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."ciudades_id_seq" TO "authenticated";



GRANT ALL ON TABLE "public"."configuraciones_cabina" TO "anon";
GRANT ALL ON TABLE "public"."configuraciones_cabina" TO "authenticated";



GRANT ALL ON TABLE "public"."modelos_aeronave" TO "anon";
GRANT ALL ON TABLE "public"."modelos_aeronave" TO "authenticated";



GRANT ALL ON SEQUENCE "public"."modelos_aeronave_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."modelos_aeronave_id_seq" TO "authenticated";



GRANT ALL ON TABLE "public"."pagos" TO "anon";
GRANT ALL ON TABLE "public"."pagos" TO "authenticated";



GRANT ALL ON TABLE "public"."paises" TO "anon";
GRANT ALL ON TABLE "public"."paises" TO "authenticated";



GRANT ALL ON SEQUENCE "public"."paises_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."paises_id_seq" TO "authenticated";



GRANT ALL ON TABLE "public"."pasajeros" TO "anon";
GRANT ALL ON TABLE "public"."pasajeros" TO "authenticated";



GRANT ALL ON TABLE "public"."reservas" TO "anon";
GRANT ALL ON TABLE "public"."reservas" TO "authenticated";



GRANT ALL ON TABLE "public"."reservas_servicios" TO "anon";
GRANT ALL ON TABLE "public"."reservas_servicios" TO "authenticated";



GRANT ALL ON TABLE "public"."reservas_suite" TO "anon";
GRANT ALL ON TABLE "public"."reservas_suite" TO "authenticated";



GRANT ALL ON TABLE "public"."roles" TO "anon";
GRANT ALL ON TABLE "public"."roles" TO "authenticated";



GRANT ALL ON SEQUENCE "public"."roles_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."roles_id_seq" TO "authenticated";



GRANT ALL ON SEQUENCE "public"."seq_numero_vuelo" TO "anon";
GRANT ALL ON SEQUENCE "public"."seq_numero_vuelo" TO "authenticated";



GRANT ALL ON TABLE "public"."servicios_extra" TO "anon";
GRANT ALL ON TABLE "public"."servicios_extra" TO "authenticated";



GRANT ALL ON SEQUENCE "public"."servicios_extra_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."servicios_extra_id_seq" TO "authenticated";



GRANT ALL ON TABLE "public"."suites" TO "anon";
GRANT ALL ON TABLE "public"."suites" TO "authenticated";



GRANT ALL ON TABLE "public"."tipos_suite" TO "anon";
GRANT ALL ON TABLE "public"."tipos_suite" TO "authenticated";



GRANT ALL ON SEQUENCE "public"."tipos_suite_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."tipos_suite_id_seq" TO "authenticated";



GRANT ALL ON TABLE "public"."usuarios" TO "anon";
GRANT ALL ON TABLE "public"."usuarios" TO "authenticated";



GRANT ALL ON TABLE "public"."vuelos" TO "anon";
GRANT ALL ON TABLE "public"."vuelos" TO "authenticated";



GRANT ALL ON TABLE "public"."v_buscador_vuelos" TO "anon";
GRANT ALL ON TABLE "public"."v_buscador_vuelos" TO "authenticated";



GRANT ALL ON TABLE "public"."v_destinos_activos" TO "anon";
GRANT ALL ON TABLE "public"."v_destinos_activos" TO "authenticated";



GRANT ALL ON TABLE "public"."v_disponibilidad_suites" TO "anon";
GRANT ALL ON TABLE "public"."v_disponibilidad_suites" TO "authenticated";



GRANT ALL ON TABLE "public"."v_pasajeros_reserva" TO "anon";
GRANT ALL ON TABLE "public"."v_pasajeros_reserva" TO "authenticated";



GRANT ALL ON TABLE "public"."v_resumen_reservas" TO "anon";
GRANT ALL ON TABLE "public"."v_resumen_reservas" TO "authenticated";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";






























-- ---------------------------------------------------------------
-- PASO 2: DATOS BASE / CATÁLOGO
-- ---------------------------------------------------------------
-- Desactivamos triggers temporalmente durante la carga masiva.
-- IMPORTANTE: como esto también desactiva los triggers de negocio
-- (no solo las FKs), todos los valores que un trigger normalmente
-- calcularía (p.ej. fecha_llegada) vienen ya calculados a mano en
-- los INSERTs de abajo — no se depende de que el trigger corra.
SET session_replication_role = replica;

-- Países
INSERT INTO "public"."paises" ("id", "nombre", "codigo_iso") VALUES
	(1, 'República Dominicana', 'DO'),
	(2, 'Estados Unidos', 'US'),
	(3, 'España', 'ES'),
	(4, 'Francia', 'FR'),
	(5, 'México', 'MX'),
	(6, 'Colombia', 'CO'),
	(7, 'Panamá', 'PA'),
	(8, 'Reino Unido', 'GB'),
	(9, 'Alemania', 'DE'),
	(10, 'Italia', 'IT'),
	(11, 'Brasil', 'BR'),
	(12, 'Argentina', 'AR'),
	(13, 'Canadá', 'CA'),
	(14, 'Emiratos Árabes Unidos', 'AE'),
	(15, 'Japón', 'JP'),
	(16, 'Portugal', 'PT'),
	(17, 'Suiza', 'CH'),
	(18, 'Países Bajos', 'NL'),
	(19, 'Grecia', 'GR'),
	(20, 'Turquía', 'TR'),
	(21, 'Singapur', 'SG'),
	(22, 'Australia', 'AU'),
	(23, 'Sudáfrica', 'ZA');

-- Ciudades
INSERT INTO "public"."ciudades" ("id", "nombre", "pais_id") VALUES
	(1, 'Santo Domingo', 1),
	(2, 'Punta Cana', 1),
	(3, 'Miami', 2),
	(4, 'Nueva York', 2),
	(5, 'Los Ángeles', 2),
	(6, 'Chicago', 2),
	(7, 'Las Vegas', 2),
	(8, 'Washington D.C.', 2),
	(9, 'Boston', 2),
	(10, 'San Francisco', 2),
	(11, 'Seattle', 2),
	(12, 'Dallas', 2),
	(13, 'Madrid', 3),
	(14, 'Barcelona', 3),
	(15, 'Ibiza', 3),
	(16, 'París', 4),
	(17, 'Niza', 4),
	(18, 'Ciudad de México', 5),
	(19, 'Cancún', 5),
	(20, 'Bogotá', 6),
	(21, 'Cartagena', 6),
	(22, 'Ciudad de Panamá', 7),
	(23, 'Londres', 8),
	(24, 'Berlín', 9),
	(25, 'Múnich', 9),
	(26, 'Roma', 10),
	(27, 'Milán', 10),
	(28, 'São Paulo', 11),
	(29, 'Río de Janeiro', 11),
	(30, 'Buenos Aires', 12),
	(31, 'Toronto', 13),
	(32, 'Vancouver', 13),
	(33, 'Dubái', 14),
	(34, 'Tokio', 15),
	(35, 'Lisboa', 16),
	(36, 'Zúrich', 17),
	(37, 'Ámsterdam', 18),
	(38, 'Atenas', 19),
	(39, 'Santorini', 19),
	(40, 'Estambul', 20),
	(41, 'Singapur', 21),
	(42, 'Sídney', 22),
	(43, 'Ciudad del Cabo', 23),
	(44, 'Johannesburgo', 23);

-- Aeropuertos
INSERT INTO "public"."aeropuertos" ("id", "codigo_iata", "nombre", "ciudad_id", "timezone") VALUES
	('fde1b07b-d6da-5548-9978-a96234367f99', 'SDQ', 'Aeropuerto Internacional Las Américas', 1, 'America/Santo_Domingo'),
	('b23b5577-15e6-5bd9-8042-12aa943fc8f3', 'PUJ', 'Aeropuerto Internacional de Punta Cana', 2, 'America/Santo_Domingo'),
	('9c10de90-f3d4-5b63-885c-2540887b276a', 'MIA', 'Miami International Airport', 3, 'America/New_York'),
	('6d87016a-b19a-50f9-85d3-dbf6e02bb9f9', 'JFK', 'John F. Kennedy International Airport', 4, 'America/New_York'),
	('fe9ba833-4f8f-50ac-882c-d41b70681143', 'LGA', 'LaGuardia Airport', 4, 'America/New_York'),
	('3afd7694-f852-5189-b38c-1baad0f53d0f', 'EWR', 'Newark Liberty International Airport', 4, 'America/New_York'),
	('39d113ec-6442-5b09-acc0-5f51864cf325', 'LAX', 'Los Angeles International Airport', 5, 'America/Los_Angeles'),
	('59521cfe-7710-5bb8-8c52-859dbfe76d2c', 'ORD', 'O''Hare International Airport', 6, 'America/Chicago'),
	('64a1d30a-841b-5f7e-9e3f-ff17c178ee85', 'MDW', 'Chicago Midway International Airport', 6, 'America/Chicago'),
	('d6f10e89-a06f-55a9-97cc-5b62fb5b743e', 'LAS', 'Harry Reid International Airport', 7, 'America/Los_Angeles'),
	('f22802c2-74d2-55ef-907b-6fcd2f5a3465', 'IAD', 'Washington Dulles International Airport', 8, 'America/New_York'),
	('46ef2832-7e35-58c0-ae02-a512b8c225ee', 'BOS', 'Logan International Airport', 9, 'America/New_York'),
	('a91368bb-004f-5b03-8c81-63e8ec166a4e', 'SFO', 'San Francisco International Airport', 10, 'America/Los_Angeles'),
	('b24614bf-c0b9-5716-8348-7cefd79f851c', 'SEA', 'Seattle-Tacoma International Airport', 11, 'America/Los_Angeles'),
	('5cdb93fb-9584-55a6-8a13-256acbc27739', 'DFW', 'Dallas/Fort Worth International Airport', 12, 'America/Chicago'),
	('77192b8c-96db-5852-ba1e-4d596bd7ad3c', 'MAD', 'Adolfo Suárez Madrid-Barajas', 13, 'Europe/Madrid'),
	('f101f7a7-01ae-5597-90f6-d55c26f16f59', 'BCN', 'Aeropuerto de Barcelona-El Prat', 14, 'Europe/Madrid'),
	('cd383d64-dce8-56ae-9ffd-d538a4005bd8', 'IBZ', 'Aeropuerto de Ibiza', 15, 'Europe/Madrid'),
	('4ee433af-8053-5265-b81f-1d10b9d917c8', 'CDG', 'Charles de Gaulle Airport', 16, 'Europe/Paris'),
	('2c9adc08-4c2a-5d96-befb-2fd519a21e8c', 'ORY', 'Aéroport de Paris-Orly', 16, 'Europe/Paris'),
	('266a11b3-f7d1-58f8-901e-b79ec34cbb1c', 'NCE', 'Aéroport de Nice Côte d''Azur', 17, 'Europe/Paris'),
	('098218f4-40a0-5884-92bb-fc412a772540', 'MEX', 'Aeropuerto Internacional Benito Juárez', 18, 'America/Mexico_City'),
	('5b88d0b3-6649-5eaf-b85d-d3cb8ae2548f', 'CUN', 'Aeropuerto Internacional de Cancún', 19, 'America/Cancun'),
	('04c02840-59cd-5123-bfe6-6c0e76984361', 'BOG', 'Aeropuerto Internacional El Dorado', 20, 'America/Bogota'),
	('dacc433f-14b2-503c-9553-d1fe9c113ac7', 'CTG', 'Aeropuerto Internacional Rafael Núñez', 21, 'America/Bogota'),
	('2682bd4e-2228-53d8-8c7e-2f6414ce3cd1', 'PTY', 'Aeropuerto Internacional de Tocumen', 22, 'America/Panama'),
	('8e350ccd-bbce-5893-895e-f19b733e9cb6', 'LHR', 'London Heathrow Airport', 23, 'Europe/London'),
	('a7ac7e31-1c1e-5d76-b794-d7901c87b05f', 'LGW', 'London Gatwick Airport', 23, 'Europe/London'),
	('c7806cd7-a694-5441-b894-77ee9cd27f5f', 'LCY', 'London City Airport', 23, 'Europe/London'),
	('ec528db5-6509-58eb-8308-c2b4348b569a', 'BER', 'Berlin Brandenburg Airport', 24, 'Europe/Berlin'),
	('4db8fecf-cfdc-58fc-baea-7c1baa1c3a0c', 'MUC', 'Munich Airport', 25, 'Europe/Berlin'),
	('7eb69c7c-8cce-5b47-8847-8aed4e8f5af7', 'FCO', 'Aeroporto di Roma-Fiumicino', 26, 'Europe/Rome'),
	('af021cd3-e5a8-56e7-ae29-90cf111cc858', 'MXP', 'Aeroporto di Milano-Malpensa', 27, 'Europe/Rome'),
	('8dfdd243-4040-5213-b85f-74784f3784bd', 'LIN', 'Aeroporto di Milano-Linate', 27, 'Europe/Rome'),
	('55d9df4c-ffed-55d2-8292-cb9e827ee6d9', 'GRU', 'Aeroporto de São Paulo-Guarulhos', 28, 'America/Sao_Paulo'),
	('88934dbe-65dd-5f06-8e5c-706516fadb26', 'GIG', 'Aeroporto do Galeão', 29, 'America/Sao_Paulo'),
	('79718ed1-869e-5064-a34c-e6080cb2c071', 'EZE', 'Aeropuerto Internacional Ministro Pistarini', 30, 'America/Argentina/Buenos_Aires'),
	('b907dc2e-28ec-56cf-90c3-7386c20ff2c9', 'YYZ', 'Toronto Pearson International Airport', 31, 'America/Toronto'),
	('c683cfcd-794b-5bac-8f38-c646a5dfdc0d', 'YVR', 'Vancouver International Airport', 32, 'America/Vancouver'),
	('87b92d94-9c75-5687-8790-72f7b220d781', 'DXB', 'Dubai International Airport', 33, 'Asia/Dubai'),
	('12600447-823d-5461-9aad-f2e97353caf6', 'HND', 'Tokio Haneda Airport', 34, 'Asia/Tokyo'),
	('5d0f1d20-f259-5ec2-b639-416e500f36d7', 'NRT', 'Narita International Airport', 34, 'Asia/Tokyo'),
	('31e00bf8-d73d-54da-b444-85f551d35bda', 'LIS', 'Aeroporto Humberto Delgado', 35, 'Europe/Lisbon'),
	('602a7307-1a54-59d9-a0e1-238fa4f113ba', 'ZRH', 'Zurich Airport', 36, 'Europe/Zurich'),
	('1ac1229f-c8c5-5136-a297-5c5774f85b6d', 'AMS', 'Amsterdam Airport Schiphol', 37, 'Europe/Amsterdam'),
	('a8f8ac8e-a6c4-5cad-8bb9-e0bf06a8e4c0', 'ATH', 'Athens International Airport', 38, 'Europe/Athens'),
	('e30c71b4-810b-5f24-be9e-a2c3db5d6c6f', 'JTR', 'Santorini (Thira) National Airport', 39, 'Europe/Athens'),
	('12c2dd3b-95f9-5e91-9f7a-d41c06946ed4', 'IST', 'Istanbul Airport', 40, 'Europe/Istanbul'),
	('8585b4a1-79c1-5170-a4f2-afad1e0dfa94', 'SIN', 'Singapore Changi Airport', 41, 'Asia/Singapore'),
	('4575ed17-06c4-59e4-a72f-bb1e61d9b0ed', 'SYD', 'Sydney Kingsford Smith Airport', 42, 'Australia/Sydney'),
	('50750176-2068-5ab4-a397-e063c465ceda', 'CPT', 'Cape Town International Airport', 43, 'Africa/Johannesburg'),
	('1ce9ea21-2607-52df-9fce-0664a4700157', 'JNB', 'OR Tambo International Airport', 44, 'Africa/Johannesburg');

-- Roles
INSERT INTO "public"."roles" ("id", "nombre") VALUES
	(1, 'Administrador'),
	(2, 'Cliente');

-- Modelos de aeronave
INSERT INTO "public"."modelos_aeronave" ("id", "fabricante", "modelo") VALUES
	(1, 'Airbus', 'A350-900 Ultra Long Range'),
	(2, 'Boeing', '777X Premium'),
	(3, 'Airbus', 'A321neo Elite'),
	(4, 'Boeing', '787-9 Dreamliner Suite'),
	(5, 'Airbus', 'A380 Sky Palace');

-- Configuraciones de cabina
INSERT INTO "public"."configuraciones_cabina" ("id", "modelo_aeronave_id", "nombre") VALUES
	('9c36325e-c17d-5684-8040-1ce517ec390b', 1, 'A350 ULR - All Suites'),
	('e93f4432-2887-5039-b596-1bbb3a2ff0e8', 2, '777X Premium - Royal Class'),
	('b0274bb8-d2e2-55ec-880f-55237f0ead75', 3, 'A321neo Elite - Regional Lux'),
	('ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', 4, '787-9 Dreamliner - Aurora Class'),
	('db7239dd-74a8-5392-b893-437d0836e646', 5, 'A380 Sky Palace - Flagship');

-- Aeronaves (flota)
INSERT INTO "public"."aeronaves" ("id", "matricula", "modelo_id", "configuracion_cabina_id") VALUES
	('2d6a68b9-66c4-5964-85ef-2d51996c50c4', 'HI-1050', 1, '9c36325e-c17d-5684-8040-1ce517ec390b'),
	('18fb960c-4981-54be-9907-84ff8bfc63bd', 'HI-2200', 2, 'e93f4432-2887-5039-b596-1bbb3a2ff0e8'),
	('e80afab1-c8a9-56a9-92e4-0c92bcaaa629', 'HI-3300', 3, 'b0274bb8-d2e2-55ec-880f-55237f0ead75'),
	('1650667e-9ae1-5be5-89ae-ec65d07fcf64', 'HI-4400', 4, 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9'),
	('d0433b31-21a5-5a0e-8934-66ecd8a78f3a', 'HI-5500', 5, 'db7239dd-74a8-5392-b893-437d0836e646');

-- Tipos de suite
INSERT INTO "public"."tipos_suite" ("id", "nombre", "capacidad", "precio_extra") VALUES
	(1, 'Single Pod', 1, 0.00),
	(2, 'Honeymoon Suite', 2, 250.00),
	(3, 'First Class Residence', 2, 800.00),
	(4, 'Family Suite', 4, 400.00),
	(5, 'Vertical Sleeper Pod', 1, 150.00);

-- Suites (mapa físico de cabina, 5 distribuciones distintas)
INSERT INTO "public"."suites" ("id", "configuracion_id", "codigo", "tipo_suite_id", "posicion_x", "posicion_y", "alto_ui") VALUES
	('f8d66c03-387f-57d8-8b66-f8eb7409b98e', '9c36325e-c17d-5684-8040-1ce517ec390b', '1A', 3, 1, 1, 2),
	('ea5f7950-eb08-577d-9da9-2f284d4b1ece', '9c36325e-c17d-5684-8040-1ce517ec390b', '1K', 3, 1, 3, 2),
	('86c3e15e-ffe0-5123-9bc8-2a6ab3b08de8', '9c36325e-c17d-5684-8040-1ce517ec390b', '2A', 2, 2, 1, 2),
	('4b9a262b-db69-52ae-86cd-5663fea2ca1d', '9c36325e-c17d-5684-8040-1ce517ec390b', '2K', 2, 2, 3, 2),
	('9366f1fd-db80-50e0-b8d2-af65b913980f', '9c36325e-c17d-5684-8040-1ce517ec390b', '3A', 4, 3, 1, 3),
	('f41ee376-61d5-5a3a-a34e-05088fd4493d', '9c36325e-c17d-5684-8040-1ce517ec390b', '3K', 4, 3, 3, 3),
	('ed1e9edd-855f-5064-bced-1fa1dcf48a5b', '9c36325e-c17d-5684-8040-1ce517ec390b', '4A', 1, 4, 1, 1),
	('a501032d-7a9c-54b4-ba8c-901602716c7e', '9c36325e-c17d-5684-8040-1ce517ec390b', '4K', 1, 4, 3, 1),
	('388966e4-3da1-5efe-a793-2a07f92f2571', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '1A', 3, 1, 1, 2),
	('a31ffe22-8918-5baf-9baf-f84ab6f83e8f', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '1K', 3, 1, 3, 2),
	('175c445b-7ac1-5272-ac19-dcbea80baacf', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '2A', 3, 2, 1, 2),
	('96e6cdfa-93aa-5d6c-b9d1-a9872d7938cd', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '2K', 2, 2, 3, 2),
	('d3d037e4-aaae-5884-a8c1-1b582358b1dd', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '3A', 2, 3, 1, 2),
	('aef587e9-01bf-5bdc-8e92-0c20b3192b87', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '3K', 2, 3, 3, 2),
	('0101c68a-5a3a-56ae-a2ff-455f74cc75a8', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '4A', 4, 4, 1, 3),
	('c7064261-6913-5415-a3cf-63e8110346b1', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '4K', 4, 4, 3, 3),
	('fc680f27-1213-5eb1-8d16-8c371eb15496', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '5A', 4, 5, 1, 3),
	('b7402494-3982-59c8-962d-a9c58cbeb7cd', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '5K', 1, 5, 3, 1),
	('ac0d0f6f-e6b4-5e1a-afa8-8db45db712b6', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '6A', 1, 6, 1, 1),
	('d94b2ff8-0631-5169-832e-3a41fd3304a7', 'e93f4432-2887-5039-b596-1bbb3a2ff0e8', '6K', 1, 6, 3, 1),
	('7e5f28a7-6402-51f9-9e39-3b42bdb14db4', 'b0274bb8-d2e2-55ec-880f-55237f0ead75', '1A', 1, 1, 1, 1),
	('e3b5a03f-d852-55d3-8e15-e5bc66f48e44', 'b0274bb8-d2e2-55ec-880f-55237f0ead75', '1K', 1, 1, 3, 1),
	('9bb8f22a-b9ac-53ec-8de9-c466f3e41677', 'b0274bb8-d2e2-55ec-880f-55237f0ead75', '2A', 1, 2, 1, 1),
	('8bcedc03-46f3-5989-a68d-489b51982ca9', 'b0274bb8-d2e2-55ec-880f-55237f0ead75', '2K', 1, 2, 3, 1),
	('39081809-4564-5917-bb17-f927c56f6df3', 'b0274bb8-d2e2-55ec-880f-55237f0ead75', '3A', 5, 3, 1, 1),
	('9607b7f3-7707-56d2-93c9-1ab500f378b7', 'b0274bb8-d2e2-55ec-880f-55237f0ead75', '3K', 5, 3, 3, 1),
	('5a0927c9-77c7-510f-81a7-4d841e0f24eb', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '1A', 3, 1, 1, 2),
	('7e72caf5-295b-5b37-9e77-103637605d3f', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '1K', 3, 1, 3, 2),
	('349fbca2-2d4b-5370-a192-686122d47e34', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '2A', 2, 2, 1, 2),
	('55b4e4f4-c3ed-508b-839a-246189e4b3ea', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '2K', 2, 2, 3, 2),
	('672ec721-455b-548d-869e-201e11c28736', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '3A', 2, 3, 1, 2),
	('88d26147-b263-52d1-a94f-429f9b0b2290', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '3K', 4, 3, 3, 3),
	('60e11075-0687-573c-8ffb-ce7d1792bb00', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '4A', 4, 4, 1, 3),
	('083189de-c95a-59bd-a26b-dc88de97c3fd', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '4K', 5, 4, 3, 1),
	('f50329e3-695d-52ef-9c3f-f97198794d05', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '5A', 5, 5, 1, 1),
	('93a68aae-1dd1-520e-830f-c7ed479a3955', 'ab3f0e03-4662-58b1-87ff-ac38e1ba62b9', '5K', 5, 5, 3, 1),
	('5d75f115-02fc-5a8e-9480-64dcf61c72eb', 'db7239dd-74a8-5392-b893-437d0836e646', '1A', 3, 1, 1, 2),
	('0dfeabdc-b241-5740-862a-160df3fa9428', 'db7239dd-74a8-5392-b893-437d0836e646', '1K', 3, 1, 3, 2),
	('cd02a77b-5579-53b0-bb10-c8a558b21b59', 'db7239dd-74a8-5392-b893-437d0836e646', '2A', 3, 2, 1, 2),
	('15874ca9-defa-5e4c-b645-2ec542a415f2', 'db7239dd-74a8-5392-b893-437d0836e646', '2K', 3, 2, 3, 2),
	('a4e1ed14-a811-5153-8c10-70977490384b', 'db7239dd-74a8-5392-b893-437d0836e646', '3A', 2, 3, 1, 2),
	('1c0e22be-74ac-571a-a469-4f8bda96fffc', 'db7239dd-74a8-5392-b893-437d0836e646', '3K', 2, 3, 3, 2),
	('b9be7c92-180d-5fc0-8e8d-fac9cf9ed489', 'db7239dd-74a8-5392-b893-437d0836e646', '4A', 2, 4, 1, 2),
	('7c0e9866-262f-5850-be15-152bab4a4876', 'db7239dd-74a8-5392-b893-437d0836e646', '4K', 2, 4, 3, 2),
	('b80197aa-3712-5f35-be68-4124c1ac565f', 'db7239dd-74a8-5392-b893-437d0836e646', '5A', 4, 5, 1, 3),
	('2d367d9c-4568-58b8-91f4-6266894b238f', 'db7239dd-74a8-5392-b893-437d0836e646', '5K', 4, 5, 3, 3),
	('67f71cf8-7f9b-569c-a590-03e409bea582', 'db7239dd-74a8-5392-b893-437d0836e646', '6A', 4, 6, 1, 3),
	('3589d770-2e94-5efc-8296-da63533f001b', 'db7239dd-74a8-5392-b893-437d0836e646', '6K', 4, 6, 3, 3),
	('c441f512-5b46-5156-84d9-369329a0be67', 'db7239dd-74a8-5392-b893-437d0836e646', '7A', 1, 7, 1, 1),
	('e6288b4d-2f7d-57f1-bbde-5b423c1362e5', 'db7239dd-74a8-5392-b893-437d0836e646', '7K', 1, 7, 3, 1),
	('ceb43d40-5028-5e70-933b-6991dc608c69', 'db7239dd-74a8-5392-b893-437d0836e646', '8A', 1, 8, 1, 1),
	('75eb23db-c3db-5d13-b2d9-227b53889b50', 'db7239dd-74a8-5392-b893-437d0836e646', '8K', 1, 8, 3, 1);

-- Servicios extra
INSERT INTO "public"."servicios_extra" ("id", "nombre", "descripcion", "precio", "tipo_cobro") VALUES
	(1, 'Traslado en Chófer (Black Car)', 'Recogida y traslado en vehículo de lujo (Clase S o similar).', 150.00, 'Por Reserva'),
	(2, 'Traslado en Helicóptero', 'Vuelo directo a la pista desde el helipuerto urbano.', 850.00, 'Por Reserva'),
	(3, 'Equipaje Puerta a Puerta', 'Recogemos tus maletas en casa y te esperan en el hotel.', 120.00, 'Por Reserva'),
	(4, 'Menú Michelin Exclusivo', 'Selección gastronómica de 5 tiempos preparada por chef privado.', 200.00, 'Por Pasajero'),
	(5, 'Seguro Élite Global', 'Cobertura médica ilimitada y cancelación sin penalización.', 95.00, 'Por Pasajero');

-- Vuelos programados (120 rutas)
INSERT INTO "public"."vuelos" ("id", "numero_vuelo", "origen_id", "destino_id", "aeronave_id", "fecha_salida", "fecha_llegada", "tarifa_base", "estado", "duracion_minutos") VALUES
	('f9897380-8d71-5a3b-8f30-81efe08d45b5', 'AERO-1001', '12600447-823d-5461-9aad-f2e97353caf6', '59521cfe-7710-5bb8-8c52-859dbfe76d2c', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-09-14 06:00:00+00', '2026-09-14 18:12:00+00', 5771.01, 'Programado', 732),
	('7fd2dc3d-c177-5dc1-8719-95b5e4a5e23e', 'AERO-1002', '602a7307-1a54-59d9-a0e1-238fa4f113ba', '12c2dd3b-95f9-5e91-9f7a-d41c06946ed4', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-08-18 02:00:00+00', '2026-08-18 04:22:00+00', 2160.62, 'Programado', 142),
	('2c199fd0-ed17-55f3-bc81-2ac8f04d0cdd', 'AERO-1003', '3afd7694-f852-5189-b38c-1baad0f53d0f', 'b24614bf-c0b9-5716-8348-7cefd79f851c', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2027-01-23 20:00:00+00', '2027-01-24 00:43:00+00', 2979.47, 'Programado', 283),
	('483371cb-a7fc-58c5-8725-031d55ea6748', 'AERO-1004', '5cdb93fb-9584-55a6-8a13-256acbc27739', 'c7806cd7-a694-5441-b894-77ee9cd27f5f', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-09-19 20:00:00+00', '2026-09-20 05:06:00+00', 5014.50, 'Programado', 546),
	('332893c7-bf3c-5b13-b912-1f87d8205b89', 'AERO-1005', '098218f4-40a0-5884-92bb-fc412a772540', 'cd383d64-dce8-56ae-9ffd-d538a4005bd8', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-11-04 06:00:00+00', '2026-11-04 17:06:00+00', 7086.91, 'Programado', 666),
	('80940e75-cc6d-5aae-ae31-8752c23065a0', 'AERO-1006', '3afd7694-f852-5189-b38c-1baad0f53d0f', 'dacc433f-14b2-503c-9553-d1fe9c113ac7', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2027-01-11 14:00:00+00', '2027-01-11 18:29:00+00', 2285.85, 'Programado', 269),
	('6314d228-9fa0-58b5-9b20-518e2ca0ad3b', 'AERO-1007', '1ce9ea21-2607-52df-9fce-0664a4700157', '9c10de90-f3d4-5b63-885c-2540887b276a', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-11-14 06:00:00+00', '2026-11-14 20:32:00+00', 12490.45, 'Programado', 872),
	('a42b88da-d6e8-58d0-8f05-0d350a13eacf', 'AERO-1008', '88934dbe-65dd-5f06-8e5c-706516fadb26', '4ee433af-8053-5265-b81f-1d10b9d917c8', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-08-21 11:00:00+00', '2026-08-21 21:56:00+00', 5902.82, 'Programado', 656),
	('bda8e361-4e0a-5095-b800-4c0477017fb3', 'AERO-1009', '3afd7694-f852-5189-b38c-1baad0f53d0f', '5cdb93fb-9584-55a6-8a13-256acbc27739', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2027-01-19 17:00:00+00', '2027-01-19 20:09:00+00', 1492.17, 'Programado', 189),
	('1b1f344e-7a1e-55ad-b6bc-c040af68f69b', 'AERO-1010', 'f22802c2-74d2-55ef-907b-6fcd2f5a3465', '04c02840-59cd-5123-bfe6-6c0e76984361', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2027-02-05 06:00:00+00', '2027-02-05 11:07:00+00', 1540.09, 'Programado', 307),
	('2087c9fb-01c6-517d-8c28-5b1f95ba253b', 'AERO-1011', 'c683cfcd-794b-5bac-8f38-c646a5dfdc0d', '12600447-823d-5461-9aad-f2e97353caf6', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-11-15 14:00:00+00', '2026-11-15 22:56:00+00', 5158.74, 'Programado', 536),
	('ef7c6dec-5039-5f65-9502-3f27868c1299', 'AERO-1012', '12600447-823d-5461-9aad-f2e97353caf6', '1ac1229f-c8c5-5136-a297-5c5774f85b6d', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-08-24 11:00:00+00', '2026-08-24 21:54:00+00', 6820.69, 'Programado', 654),
	('c63cca28-72db-5432-8a59-799333bb9c2d', 'AERO-1013', '9c10de90-f3d4-5b63-885c-2540887b276a', '1ce9ea21-2607-52df-9fce-0664a4700157', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-10-03 17:00:00+00', '2026-10-04 08:20:00+00', 7738.39, 'Programado', 920),
	('2d47a702-f38b-58a6-ac73-9b97920edceb', 'AERO-1014', 'b24614bf-c0b9-5716-8348-7cefd79f851c', '5d0f1d20-f259-5ec2-b639-416e500f36d7', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2027-01-21 23:00:00+00', '2027-01-22 07:59:00+00', 7609.52, 'Programado', 539),
	('e8d826fb-aef8-53b4-809c-a8b7f3667d10', 'AERO-1015', 'd6f10e89-a06f-55a9-97cc-5b62fb5b743e', 'f101f7a7-01ae-5597-90f6-d55c26f16f59', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-12-25 14:00:00+00', '2026-12-26 00:51:00+00', 6740.70, 'Programado', 651),
	('f919cc6d-a8d2-54d5-a7f5-7eccec321d67', 'AERO-1016', '12c2dd3b-95f9-5e91-9f7a-d41c06946ed4', 'b907dc2e-28ec-56cf-90c3-7386c20ff2c9', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-09-14 23:00:00+00', '2026-09-15 08:31:00+00', 7541.95, 'Programado', 571),
	('b1b3f04d-3351-5cc6-baca-1de5fce4789c', 'AERO-1017', '6d87016a-b19a-50f9-85d3-dbf6e02bb9f9', '59521cfe-7710-5bb8-8c52-859dbfe76d2c', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-11-26 06:00:00+00', '2026-11-26 07:46:00+00', 1204.38, 'Programado', 106),
	('d3f05835-6795-5892-96d4-9ee9e16079cf', 'AERO-1018', 'dacc433f-14b2-503c-9553-d1fe9c113ac7', 'c683cfcd-794b-5bac-8f38-c646a5dfdc0d', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-08-12 06:00:00+00', '2026-08-12 13:32:00+00', 4216.34, 'Programado', 452),
	('69e2d17e-eb5d-544a-87d1-424679aa4e74', 'AERO-1019', '602a7307-1a54-59d9-a0e1-238fa4f113ba', '55d9df4c-ffed-55d2-8292-cb9e827ee6d9', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-11-29 09:00:00+00', '2026-11-29 20:31:00+00', 5720.15, 'Programado', 691),
	('ab75a6f8-bbe6-5259-ad63-ce3f266daca7', 'AERO-1020', 'ec528db5-6509-58eb-8308-c2b4348b569a', 'fde1b07b-d6da-5548-9978-a96234367f99', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-09-06 14:00:00+00', '2026-09-06 23:32:00+00', 5036.59, 'Programado', 572),
	('a58fa877-f64f-5743-880f-821d26fc84d9', 'AERO-1021', '12600447-823d-5461-9aad-f2e97353caf6', 'af021cd3-e5a8-56e7-ae29-90cf111cc858', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-09-20 02:00:00+00', '2026-09-20 13:17:00+00', 6704.98, 'Programado', 677),
	('75456df6-2793-5c9b-aebc-fe2189c323a9', 'AERO-1022', 'c683cfcd-794b-5bac-8f38-c646a5dfdc0d', '266a11b3-f7d1-58f8-901e-b79ec34cbb1c', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-11-10 14:00:00+00', '2026-11-10 23:46:00+00', 7634.32, 'Programado', 586),
	('4a2ae731-9ed3-5b39-b346-5ee11b32f482', 'AERO-1023', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', '6d87016a-b19a-50f9-85d3-dbf6e02bb9f9', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-12-12 06:00:00+00', '2026-12-12 12:52:00+00', 3987.94, 'Programado', 412),
	('28985f47-4848-52b1-ab79-e6858682f972', 'AERO-1024', '4575ed17-06c4-59e4-a72f-bb1e61d9b0ed', '64a1d30a-841b-5f7e-9e3f-ff17c178ee85', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-09-21 14:00:00+00', '2026-09-22 07:46:00+00', 9101.67, 'Programado', 1066),
	('f7ed2082-5dcd-5764-94cf-e43239df491b', 'AERO-1025', '8dfdd243-4040-5213-b85f-74784f3784bd', 'c683cfcd-794b-5bac-8f38-c646a5dfdc0d', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2027-02-02 11:00:00+00', '2027-02-02 20:46:00+00', 8391.40, 'Programado', 586),
	('41fc6ee5-b8f8-5b94-b8ca-c9e7d5347580', 'AERO-1026', 'a8f8ac8e-a6c4-5cad-8bb9-e0bf06a8e4c0', '2c9adc08-4c2a-5d96-befb-2fd519a21e8c', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-12-20 23:00:00+00', '2026-12-21 01:59:00+00', 1576.48, 'Programado', 179),
	('362d2ec3-2b58-56ad-9a3f-97207d9861a9', 'AERO-1027', '59521cfe-7710-5bb8-8c52-859dbfe76d2c', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2027-01-07 11:00:00+00', '2027-01-07 18:55:00+00', 4742.17, 'Programado', 475),
	('0e85570e-2705-5020-a3ab-c8e43fb858b4', 'AERO-1028', 'b907dc2e-28ec-56cf-90c3-7386c20ff2c9', '5cdb93fb-9584-55a6-8a13-256acbc27739', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-08-25 11:00:00+00', '2026-08-25 13:41:00+00', 1422.50, 'Programado', 161),
	('447ee3e8-687f-5e58-b49d-38552491c674', 'AERO-1029', 'fe9ba833-4f8f-50ac-882c-d41b70681143', '9c10de90-f3d4-5b63-885c-2540887b276a', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-10-20 23:00:00+00', '2026-10-21 01:34:00+00', 778.17, 'Programado', 154),
	('99647b79-7914-595e-bff9-700d6aa04871', 'AERO-1030', 'b24614bf-c0b9-5716-8348-7cefd79f851c', '55d9df4c-ffed-55d2-8292-cb9e827ee6d9', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-12-09 20:00:00+00', '2026-12-10 08:48:00+00', 7358.64, 'Programado', 768),
	('aa5e019b-d7b8-56ab-be43-7ec13a9b74de', 'AERO-1031', 'a91368bb-004f-5b03-8c81-63e8ec166a4e', '39d113ec-6442-5b09-acc0-5f51864cf325', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-11-23 23:00:00+00', '2026-11-24 00:17:00+00', 605.12, 'Programado', 77),
	('1ca5269c-5698-570a-859d-63d457a09b4b', 'AERO-1032', 'e30c71b4-810b-5f24-be9e-a2c3db5d6c6f', '6d87016a-b19a-50f9-85d3-dbf6e02bb9f9', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-11-04 06:00:00+00', '2026-11-04 15:48:00+00', 4796.65, 'Programado', 588),
	('102f6cda-bf1f-5de9-9859-cd692559f078', 'AERO-1033', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', 'a91368bb-004f-5b03-8c81-63e8ec166a4e', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-09-25 14:00:00+00', '2026-09-26 01:00:00+00', 6251.56, 'Programado', 660),
	('24464f4b-e151-5081-8726-fadf07a8dcfa', 'AERO-1034', 'ec528db5-6509-58eb-8308-c2b4348b569a', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-12-28 06:00:00+00', '2026-12-28 08:48:00+00', 1401.13, 'Programado', 168),
	('700ea78f-9681-5687-8670-63bf40a39c78', 'AERO-1035', '6d87016a-b19a-50f9-85d3-dbf6e02bb9f9', '5d0f1d20-f259-5ec2-b639-416e500f36d7', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-10-09 09:00:00+00', '2026-10-09 21:55:00+00', 6709.93, 'Programado', 775),
	('9ed30399-14f8-55b1-bb6c-7387abcd5eda', 'AERO-1036', '8e350ccd-bbce-5893-895e-f19b733e9cb6', '7eb69c7c-8cce-5b47-8847-8aed4e8f5af7', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-08-25 09:00:00+00', '2026-08-25 11:09:00+00', 1255.33, 'Programado', 129),
	('1aad6904-65ce-562c-a7be-eb6d58df2982', 'AERO-1037', 'dacc433f-14b2-503c-9553-d1fe9c113ac7', 'fde1b07b-d6da-5548-9978-a96234367f99', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-12-04 14:00:00+00', '2026-12-04 15:47:00+00', 1044.03, 'Programado', 107),
	('e9483756-c607-5bda-aee3-6c6803106258', 'AERO-1038', 'a7ac7e31-1c1e-5d76-b794-d7901c87b05f', '1ac1229f-c8c5-5136-a297-5c5774f85b6d', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-10-24 11:00:00+00', '2026-10-24 12:03:00+00', 877.19, 'Programado', 63),
	('fc779e00-3a07-5b96-a35c-8fa32c996096', 'AERO-1039', '6d87016a-b19a-50f9-85d3-dbf6e02bb9f9', 'b907dc2e-28ec-56cf-90c3-7386c20ff2c9', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-08-24 02:00:00+00', '2026-08-24 03:02:00+00', 1118.32, 'Programado', 62),
	('6b2659f5-1792-5d51-82bc-f029ca0529aa', 'AERO-1040', 'b907dc2e-28ec-56cf-90c3-7386c20ff2c9', '4db8fecf-cfdc-58fc-baea-7c1baa1c3a0c', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-12-18 06:00:00+00', '2026-12-18 13:42:00+00', 5968.13, 'Programado', 462),
	('d0189a63-89b9-5b5f-877e-2afe3e3e4554', 'AERO-1041', '46ef2832-7e35-58c0-ae02-a512b8c225ee', 'fe9ba833-4f8f-50ac-882c-d41b70681143', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-10-09 20:00:00+00', '2026-10-09 20:47:00+00', 892.69, 'Programado', 47),
	('0091493c-770d-5800-84f5-db1762227281', 'AERO-1042', '59521cfe-7710-5bb8-8c52-859dbfe76d2c', '79718ed1-869e-5064-a34c-e6080cb2c071', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-11-25 17:00:00+00', '2026-11-26 03:27:00+00', 6448.80, 'Programado', 627),
	('ddbf8fa6-a892-5a27-88c7-597a09b24e71', 'AERO-1043', 'f101f7a7-01ae-5597-90f6-d55c26f16f59', 'b24614bf-c0b9-5716-8348-7cefd79f851c', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-09-12 14:00:00+00', '2026-09-13 00:26:00+00', 5320.34, 'Programado', 626),
	('de659919-4621-5d36-afd2-e34872b93790', 'AERO-1044', 'ec528db5-6509-58eb-8308-c2b4348b569a', '266a11b3-f7d1-58f8-901e-b79ec34cbb1c', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2027-01-01 06:00:00+00', '2027-01-01 07:39:00+00', 902.34, 'Programado', 99),
	('1c58992c-01ab-5509-b162-fd703a39cc21', 'AERO-1045', 'fe9ba833-4f8f-50ac-882c-d41b70681143', '55d9df4c-ffed-55d2-8292-cb9e827ee6d9', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-11-07 06:00:00+00', '2026-11-07 15:05:00+00', 5218.78, 'Programado', 545),
	('91e953a9-5382-545b-add5-934e7af77fe7', 'AERO-1046', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', '04c02840-59cd-5123-bfe6-6c0e76984361', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-12-27 14:00:00+00', '2026-12-27 23:36:00+00', 5031.56, 'Programado', 576),
	('0c738b57-7899-51f6-959a-f66c60981e66', 'AERO-1047', '87b92d94-9c75-5687-8790-72f7b220d781', '1ce9ea21-2607-52df-9fce-0664a4700157', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-12-29 14:00:00+00', '2026-12-29 21:24:00+00', 6279.90, 'Programado', 444),
	('a878bd9e-cd52-5646-8205-faa173c7c633', 'AERO-1048', '31e00bf8-d73d-54da-b444-85f551d35bda', '39d113ec-6442-5b09-acc0-5f51864cf325', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-09-06 09:00:00+00', '2026-09-06 19:41:00+00', 6107.16, 'Programado', 641),
	('6b71fdd3-0335-5f0d-940c-119b21280ab1', 'AERO-1049', 'cd383d64-dce8-56ae-9ffd-d538a4005bd8', '4ee433af-8053-5265-b81f-1d10b9d917c8', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-10-01 14:00:00+00', '2026-10-01 15:43:00+00', 1609.32, 'Programado', 103),
	('32521b16-3339-57b6-b59c-3b4b750d9f10', 'AERO-1050', 'af021cd3-e5a8-56e7-ae29-90cf111cc858', '7eb69c7c-8cce-5b47-8847-8aed4e8f5af7', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-11-26 14:00:00+00', '2026-11-26 15:00:00+00', 304.87, 'Programado', 60),
	('21fe1219-f416-590d-9107-6ad9d16476b4', 'AERO-1051', '9c10de90-f3d4-5b63-885c-2540887b276a', 'fde1b07b-d6da-5548-9978-a96234367f99', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-10-16 09:00:00+00', '2026-10-16 11:05:00+00', 636.23, 'Programado', 125),
	('3fc6b2d6-30c8-5e44-9c58-76fac5e9aff9', 'AERO-1052', '12c2dd3b-95f9-5e91-9f7a-d41c06946ed4', 'c7806cd7-a694-5441-b894-77ee9cd27f5f', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-09-07 06:00:00+00', '2026-09-07 09:21:00+00', 2788.13, 'Programado', 201),
	('2fe2c213-4e0c-5ba3-b7d7-20f1e865c7ca', 'AERO-1053', '1ac1229f-c8c5-5136-a297-5c5774f85b6d', 'd6f10e89-a06f-55a9-97cc-5b62fb5b743e', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-09-16 20:00:00+00', '2026-09-17 06:28:00+00', 5153.99, 'Programado', 628),
	('f5ba47d3-bb7c-5bec-b8ec-b95e0af260b4', 'AERO-1054', '64a1d30a-841b-5f7e-9e3f-ff17c178ee85', '9c10de90-f3d4-5b63-885c-2540887b276a', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-08-20 17:00:00+00', '2026-08-20 19:55:00+00', 875.96, 'Programado', 175),
	('68d2fecc-cbb0-5224-9cad-1a45671dc117', 'AERO-1055', 'b24614bf-c0b9-5716-8348-7cefd79f851c', '602a7307-1a54-59d9-a0e1-238fa4f113ba', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-12-31 20:00:00+00', '2027-01-01 05:50:00+00', 5857.72, 'Programado', 590),
	('1fb84891-89d1-592b-ac93-0839b5d95702', 'AERO-1056', '87b92d94-9c75-5687-8790-72f7b220d781', '12c2dd3b-95f9-5e91-9f7a-d41c06946ed4', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-09-24 20:00:00+00', '2026-09-24 23:52:00+00', 2492.77, 'Programado', 232),
	('ace290e4-7f53-5eb9-9e8a-547e50eb0a60', 'AERO-1057', 'b23b5577-15e6-5bd9-8042-12aa943fc8f3', '46ef2832-7e35-58c0-ae02-a512b8c225ee', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-10-12 14:00:00+00', '2026-10-12 17:50:00+00', 1139.16, 'Programado', 230),
	('c4e36eba-fccf-51af-bf60-742e790dd9d9', 'AERO-1058', 'f22802c2-74d2-55ef-907b-6fcd2f5a3465', '50750176-2068-5ab4-a397-e063c465ceda', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-12-08 11:00:00+00', '2026-12-09 02:14:00+00', 7754.22, 'Programado', 914),
	('b4e83f9e-dd7a-5050-a2bf-9697fdb96186', 'AERO-1059', 'a91368bb-004f-5b03-8c81-63e8ec166a4e', 'ec528db5-6509-58eb-8308-c2b4348b569a', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-10-07 11:00:00+00', '2026-10-07 21:55:00+00', 5950.13, 'Programado', 655),
	('898558a8-4d09-5d37-a4d4-54e90604f90d', 'AERO-1060', 'b23b5577-15e6-5bd9-8042-12aa943fc8f3', '31e00bf8-d73d-54da-b444-85f551d35bda', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-08-27 14:00:00+00', '2026-08-27 21:23:00+00', 4323.67, 'Programado', 443),
	('0745d142-9c28-52c0-bd86-036e9b1c5c8b', 'AERO-1061', '5b88d0b3-6649-5eaf-b85d-d3cb8ae2548f', '5d0f1d20-f259-5ec2-b639-416e500f36d7', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-09-08 14:00:00+00', '2026-09-09 03:39:00+00', 11598.46, 'Programado', 819),
	('60c9978a-eea0-51a0-be49-ea8ab70e853b', 'AERO-1062', '46ef2832-7e35-58c0-ae02-a512b8c225ee', 'b907dc2e-28ec-56cf-90c3-7386c20ff2c9', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-11-29 17:00:00+00', '2026-11-29 18:16:00+00', 378.00, 'Programado', 76),
	('cba9fae7-7fad-5d33-ac10-9cfb9eabf115', 'AERO-1063', 'e30c71b4-810b-5f24-be9e-a2c3db5d6c6f', '50750176-2068-5ab4-a397-e063c465ceda', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-12-18 06:00:00+00', '2026-12-18 15:33:00+00', 5046.05, 'Programado', 573),
	('56c97980-6793-5c2d-b3ae-bdf51652d3fd', 'AERO-1064', 'dacc433f-14b2-503c-9553-d1fe9c113ac7', '79718ed1-869e-5064-a34c-e6080cb2c071', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-11-29 02:00:00+00', '2026-11-29 08:28:00+00', 3686.09, 'Programado', 388),
	('c41298bf-7bae-56b6-881d-9adb97bcabd9', 'AERO-1065', '8dfdd243-4040-5213-b85f-74784f3784bd', '1ce9ea21-2607-52df-9fce-0664a4700157', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2027-01-27 17:00:00+00', '2027-01-28 02:42:00+00', 5761.22, 'Programado', 582),
	('471bc350-16f0-57df-ba2d-5534fd2443af', 'AERO-1066', '87b92d94-9c75-5687-8790-72f7b220d781', '266a11b3-f7d1-58f8-901e-b79ec34cbb1c', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2027-01-27 20:00:00+00', '2027-01-28 02:03:00+00', 2973.97, 'Programado', 363),
	('8ca5f46c-1172-513d-8fde-91844a743b90', 'AERO-1067', '266a11b3-f7d1-58f8-901e-b79ec34cbb1c', '2682bd4e-2228-53d8-8c7e-2f6414ce3cd1', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2027-01-27 20:00:00+00', '2027-01-28 06:47:00+00', 5465.11, 'Programado', 647),
	('7387d309-1a61-5e66-87da-732956bdbdb2', 'AERO-1068', '602a7307-1a54-59d9-a0e1-238fa4f113ba', '12c2dd3b-95f9-5e91-9f7a-d41c06946ed4', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-08-10 14:00:00+00', '2026-08-10 16:32:00+00', 1554.67, 'Programado', 152),
	('8e1494ee-1db0-50cf-a189-4ada239092a1', 'AERO-1069', '4ee433af-8053-5265-b81f-1d10b9d917c8', 'b24614bf-c0b9-5716-8348-7cefd79f851c', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-12-01 11:00:00+00', '2026-12-01 20:19:00+00', 7512.91, 'Programado', 559),
	('10cc1244-8d90-5b34-9fa8-b0b788a55468', 'AERO-1070', 'af021cd3-e5a8-56e7-ae29-90cf111cc858', '4db8fecf-cfdc-58fc-baea-7c1baa1c3a0c', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2027-01-26 17:00:00+00', '2027-01-26 17:50:00+00', 618.20, 'Programado', 50),
	('cb127091-071f-51aa-b250-4454df3fd392', 'AERO-1071', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', '602a7307-1a54-59d9-a0e1-238fa4f113ba', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-09-16 02:00:00+00', '2026-09-16 04:02:00+00', 618.68, 'Programado', 122),
	('1d62313e-7a0d-5a4b-8ddd-aa1178c42164', 'AERO-1072', '9c10de90-f3d4-5b63-885c-2540887b276a', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2027-01-18 11:00:00+00', '2027-01-18 19:09:00+00', 6688.13, 'Programado', 489),
	('6da5bad8-56a6-5308-9f14-822a2759a502', 'AERO-1073', 'a8f8ac8e-a6c4-5cad-8bb9-e0bf06a8e4c0', '1ac1229f-c8c5-5136-a297-5c5774f85b6d', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-09-16 02:00:00+00', '2026-09-16 05:07:00+00', 1607.73, 'Programado', 187),
	('6fa3e26a-1296-53f0-8531-e8d2846b1197', 'AERO-1074', '8585b4a1-79c1-5170-a4f2-afad1e0dfa94', '4575ed17-06c4-59e4-a72f-bb1e61d9b0ed', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2027-02-04 23:00:00+00', '2027-02-05 06:53:00+00', 3687.23, 'Programado', 473),
	('fe8ebb53-e8d2-5973-b074-41bbc3314848', 'AERO-1075', '6d87016a-b19a-50f9-85d3-dbf6e02bb9f9', '88934dbe-65dd-5f06-8e5c-706516fadb26', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-12-06 17:00:00+00', '2026-12-07 02:05:00+00', 5494.22, 'Programado', 545),
	('bb396dcb-e154-538d-a744-6baf93679e66', 'AERO-1076', '8585b4a1-79c1-5170-a4f2-afad1e0dfa94', 'c7806cd7-a694-5441-b894-77ee9cd27f5f', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-12-09 23:00:00+00', '2026-12-10 11:26:00+00', 10475.09, 'Programado', 746),
	('9ff5c6db-8f9b-57b0-8389-3664157989ca', 'AERO-1077', 'f101f7a7-01ae-5597-90f6-d55c26f16f59', '8585b4a1-79c1-5170-a4f2-afad1e0dfa94', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-12-21 23:00:00+00', '2026-12-22 11:38:00+00', 7839.23, 'Programado', 758),
	('493b6124-22f0-5618-945e-f14834e2efe3', 'AERO-1078', '12600447-823d-5461-9aad-f2e97353caf6', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-10-22 11:00:00+00', '2026-10-22 23:53:00+00', 6328.61, 'Programado', 773),
	('8d908338-76b2-5084-81be-05cbdab48d1d', 'AERO-1079', 'cd383d64-dce8-56ae-9ffd-d538a4005bd8', '098218f4-40a0-5884-92bb-fc412a772540', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-10-08 20:00:00+00', '2026-10-09 07:17:00+00', 5690.49, 'Programado', 677),
	('060b0be3-eb44-5378-8136-30fc48a3e73d', 'AERO-1080', '1ac1229f-c8c5-5136-a297-5c5774f85b6d', 'd6f10e89-a06f-55a9-97cc-5b62fb5b743e', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-11-02 23:00:00+00', '2026-11-03 09:00:00+00', 6007.29, 'Programado', 600),
	('222c7b88-fcf5-5cf4-a761-7ac6c0fd1d22', 'AERO-1081', '8e350ccd-bbce-5893-895e-f19b733e9cb6', '6d87016a-b19a-50f9-85d3-dbf6e02bb9f9', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2027-01-06 02:00:00+00', '2027-01-06 08:49:00+00', 4023.19, 'Programado', 409),
	('b114b399-5413-5409-9ae5-7435e6456547', 'AERO-1082', 'dacc433f-14b2-503c-9553-d1fe9c113ac7', '4db8fecf-cfdc-58fc-baea-7c1baa1c3a0c', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-11-17 20:00:00+00', '2026-11-18 06:52:00+00', 5154.48, 'Programado', 652),
	('7c44bea3-0459-52e7-bfb5-78ce1bb9bca0', 'AERO-1083', '55d9df4c-ffed-55d2-8292-cb9e827ee6d9', '12c2dd3b-95f9-5e91-9f7a-d41c06946ed4', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-11-29 23:00:00+00', '2026-11-30 11:26:00+00', 7122.95, 'Programado', 746),
	('7115f46b-ca01-5b06-9ee7-059b65af0778', 'AERO-1084', 'b23b5577-15e6-5bd9-8042-12aa943fc8f3', 'dacc433f-14b2-503c-9553-d1fe9c113ac7', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-12-07 09:00:00+00', '2026-12-07 11:03:00+00', 590.47, 'Programado', 123),
	('4f0def71-14c5-5a19-9164-e9cfccf6ac08', 'AERO-1085', '87b92d94-9c75-5687-8790-72f7b220d781', '55d9df4c-ffed-55d2-8292-cb9e827ee6d9', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2027-01-26 02:00:00+00', '2027-01-26 16:40:00+00', 7213.68, 'Programado', 880),
	('cdc8f2dc-6c4c-562d-9cd4-dc72fd73a261', 'AERO-1086', '3afd7694-f852-5189-b38c-1baad0f53d0f', '5d0f1d20-f259-5ec2-b639-416e500f36d7', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-09-25 02:00:00+00', '2026-09-25 14:17:00+00', 10439.84, 'Programado', 737),
	('33b37d36-0fcd-539f-b7e3-e4d3805de24d', 'AERO-1087', 'f101f7a7-01ae-5597-90f6-d55c26f16f59', 'dacc433f-14b2-503c-9553-d1fe9c113ac7', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-11-04 20:00:00+00', '2026-11-05 05:51:00+00', 5163.68, 'Programado', 591),
	('0b314879-0e36-549e-980a-61b90840e247', 'AERO-1088', 'cd383d64-dce8-56ae-9ffd-d538a4005bd8', '8585b4a1-79c1-5170-a4f2-afad1e0dfa94', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-12-08 02:00:00+00', '2026-12-08 14:29:00+00', 10515.49, 'Programado', 749),
	('00afda08-6d5b-522a-a538-08a7e41e7397', 'AERO-1089', '12c2dd3b-95f9-5e91-9f7a-d41c06946ed4', '55d9df4c-ffed-55d2-8292-cb9e827ee6d9', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-08-27 02:00:00+00', '2026-08-27 14:46:00+00', 5993.29, 'Programado', 766),
	('eb9d434e-9b3b-52fd-9bd6-7b2ef20cff0b', 'AERO-1090', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', 'a91368bb-004f-5b03-8c81-63e8ec166a4e', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-12-09 06:00:00+00', '2026-12-09 17:12:00+00', 5321.91, 'Programado', 672),
	('e2df00d7-a5ff-53d1-86f3-b4fb5f76da83', 'AERO-1091', '79718ed1-869e-5064-a34c-e6080cb2c071', 'b24614bf-c0b9-5716-8348-7cefd79f851c', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-09-21 06:00:00+00', '2026-09-21 18:39:00+00', 10562.96, 'Programado', 759),
	('53ba9419-9b43-5932-b36d-5a254ca06599', 'AERO-1092', '2c9adc08-4c2a-5d96-befb-2fd519a21e8c', '39d113ec-6442-5b09-acc0-5f51864cf325', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-11-14 20:00:00+00', '2026-11-15 07:01:00+00', 5428.68, 'Programado', 661),
	('a1f4f666-9fc9-5249-b8df-4a392b176725', 'AERO-1093', 'a8f8ac8e-a6c4-5cad-8bb9-e0bf06a8e4c0', 'a91368bb-004f-5b03-8c81-63e8ec166a4e', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-10-26 06:00:00+00', '2026-10-26 19:04:00+00', 6066.25, 'Programado', 784),
	('2eccb96c-0014-5055-9012-8d21e812243a', 'AERO-1094', '50750176-2068-5ab4-a397-e063c465ceda', '79718ed1-869e-5064-a34c-e6080cb2c071', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2027-01-26 17:00:00+00', '2027-01-27 01:30:00+00', 4156.90, 'Programado', 510),
	('82cf06e0-8713-5a96-9cd6-9d3f31fd7468', 'AERO-1095', 'fe9ba833-4f8f-50ac-882c-d41b70681143', 'af021cd3-e5a8-56e7-ae29-90cf111cc858', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-12-13 06:00:00+00', '2026-12-13 14:12:00+00', 2558.31, 'Programado', 492),
	('76f4b41e-026b-53be-aaec-4c5ab9cc486c', 'AERO-1096', 'a7ac7e31-1c1e-5d76-b794-d7901c87b05f', '04c02840-59cd-5123-bfe6-6c0e76984361', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-12-21 14:00:00+00', '2026-12-21 23:43:00+00', 7868.79, 'Programado', 583),
	('3d4a7c1e-9e89-59f4-83b9-c1d46cd161bf', 'AERO-1097', '87b92d94-9c75-5687-8790-72f7b220d781', '1ce9ea21-2607-52df-9fce-0664a4700157', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2027-01-08 14:00:00+00', '2027-01-08 21:39:00+00', 6120.07, 'Programado', 459),
	('1c7383d2-3c14-5806-b746-9a18ff84756c', 'AERO-1098', '266a11b3-f7d1-58f8-901e-b79ec34cbb1c', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-10-11 23:00:00+00', '2026-10-12 00:40:00+00', 890.60, 'Programado', 100),
	('a3cb4176-1998-507d-b828-f105b8a57d69', 'AERO-1099', '79718ed1-869e-5064-a34c-e6080cb2c071', '87b92d94-9c75-5687-8790-72f7b220d781', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-11-01 09:00:00+00', '2026-11-02 00:25:00+00', 11635.05, 'Programado', 925),
	('853d7416-e48e-5d7e-9cc4-140a02690508', 'AERO-1100', '7eb69c7c-8cce-5b47-8847-8aed4e8f5af7', 'b24614bf-c0b9-5716-8348-7cefd79f851c', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2027-01-09 14:00:00+00', '2027-01-10 00:55:00+00', 5604.87, 'Programado', 655),
	('a1baeb12-30b9-5454-bb27-ac27a0cd102b', 'AERO-1101', '88934dbe-65dd-5f06-8e5c-706516fadb26', 'fde1b07b-d6da-5548-9978-a96234367f99', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-11-22 23:00:00+00', '2026-11-23 05:26:00+00', 5022.35, 'Programado', 386),
	('52be5325-bf2c-5ed4-95ed-9b94895f66e9', 'AERO-1102', '77192b8c-96db-5852-ba1e-4d596bd7ad3c', '1ac1229f-c8c5-5136-a297-5c5774f85b6d', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-08-14 06:00:00+00', '2026-08-14 08:21:00+00', 1219.19, 'Programado', 141),
	('db96014c-e5ba-52ab-a66e-ebceae5c8147', 'AERO-1103', '4ee433af-8053-5265-b81f-1d10b9d917c8', '5cdb93fb-9584-55a6-8a13-256acbc27739', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2027-01-05 17:00:00+00', '2027-01-06 02:09:00+00', 7269.19, 'Programado', 549),
	('a98ec85a-026e-5312-9102-1881940dcc59', 'AERO-1104', '4db8fecf-cfdc-58fc-baea-7c1baa1c3a0c', '88934dbe-65dd-5f06-8e5c-706516fadb26', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-12-28 17:00:00+00', '2026-12-29 04:32:00+00', 6385.01, 'Programado', 692),
	('25e191ac-5c5b-52e8-abb0-bea2cf41b0e1', 'AERO-1105', '5b88d0b3-6649-5eaf-b85d-d3cb8ae2548f', '1ac1229f-c8c5-5136-a297-5c5774f85b6d', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-10-08 06:00:00+00', '2026-10-08 15:33:00+00', 7557.20, 'Programado', 573),
	('50f18e0d-7b99-5e35-ad3f-5e01ffd07224', 'AERO-1106', 'e30c71b4-810b-5f24-be9e-a2c3db5d6c6f', 'a91368bb-004f-5b03-8c81-63e8ec166a4e', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2027-02-02 09:00:00+00', '2027-02-02 22:07:00+00', 7122.99, 'Programado', 787),
	('be8ccb14-0223-5557-b308-24d115dcec96', 'AERO-1107', 'a91368bb-004f-5b03-8c81-63e8ec166a4e', 'b24614bf-c0b9-5716-8348-7cefd79f851c', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-12-22 14:00:00+00', '2026-12-22 15:48:00+00', 1027.56, 'Programado', 108),
	('e86bbf38-7b0b-5f82-b74b-9878d1d572b3', 'AERO-1108', '39d113ec-6442-5b09-acc0-5f51864cf325', 'a91368bb-004f-5b03-8c81-63e8ec166a4e', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-10-26 02:00:00+00', '2026-10-26 03:12:00+00', 344.63, 'Programado', 72),
	('fb9c3e07-e0cd-537d-bee9-6973d8033a33', 'AERO-1109', 'a8f8ac8e-a6c4-5cad-8bb9-e0bf06a8e4c0', '55d9df4c-ffed-55d2-8292-cb9e827ee6d9', '18fb960c-4981-54be-9907-84ff8bfc63bd', '2026-08-23 14:00:00+00', '2026-08-24 01:41:00+00', 6612.63, 'Programado', 701),
	('5b8e7037-2bd8-56f1-990e-1752a4ab8072', 'AERO-1110', '1ac1229f-c8c5-5136-a297-5c5774f85b6d', '64a1d30a-841b-5f7e-9e3f-ff17c178ee85', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2027-01-03 14:00:00+00', '2027-01-03 21:59:00+00', 4448.37, 'Programado', 479),
	('e4b4e37e-6335-5198-8b5e-671f60b56c53', 'AERO-1111', '4db8fecf-cfdc-58fc-baea-7c1baa1c3a0c', 'c7806cd7-a694-5441-b894-77ee9cd27f5f', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-10-13 23:00:00+00', '2026-10-14 00:36:00+00', 507.11, 'Programado', 96),
	('bfd9608c-75b5-5b6d-8c4b-25b59bdfc91a', 'AERO-1112', '59521cfe-7710-5bb8-8c52-859dbfe76d2c', 'fe9ba833-4f8f-50ac-882c-d41b70681143', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2027-01-18 02:00:00+00', '2027-01-18 03:58:00+00', 972.77, 'Programado', 118),
	('9d6f8f75-52ef-5085-a595-f38fffc7b06d', 'AERO-1113', '79718ed1-869e-5064-a34c-e6080cb2c071', '2c9adc08-4c2a-5d96-befb-2fd519a21e8c', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-11-24 11:00:00+00', '2026-11-25 00:14:00+00', 6156.89, 'Programado', 794),
	('77cd398e-723e-5bb0-bfe6-d09c318cf398', 'AERO-1114', 'dacc433f-14b2-503c-9553-d1fe9c113ac7', 'c7806cd7-a694-5441-b894-77ee9cd27f5f', 'd0433b31-21a5-5a0e-8934-66ecd8a78f3a', '2026-11-27 14:00:00+00', '2026-11-27 23:22:00+00', 7941.53, 'Programado', 562),
	('5e7c00d4-b1f8-51fe-bd4b-87372e913e2d', 'AERO-1115', '79718ed1-869e-5064-a34c-e6080cb2c071', '87b92d94-9c75-5687-8790-72f7b220d781', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-10-02 11:00:00+00', '2026-10-03 03:09:00+00', 8376.83, 'Programado', 969),
	('28fd4555-12d3-50f2-bcb0-75fa08e634ab', 'AERO-1116', 'f101f7a7-01ae-5597-90f6-d55c26f16f59', '31e00bf8-d73d-54da-b444-85f551d35bda', '2d6a68b9-66c4-5964-85ef-2d51996c50c4', '2026-12-29 06:00:00+00', '2026-12-29 07:39:00+00', 837.50, 'Programado', 99),
	('171bb9a4-fdc8-5687-9fcf-e35f48fbd146', 'AERO-1117', 'f22802c2-74d2-55ef-907b-6fcd2f5a3465', 'fde1b07b-d6da-5548-9978-a96234367f99', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-12-08 14:00:00+00', '2026-12-08 17:21:00+00', 1795.50, 'Programado', 201),
	('98fcffee-e431-5964-8857-3cae25ac83d2', 'AERO-1118', '9c10de90-f3d4-5b63-885c-2540887b276a', '5cdb93fb-9584-55a6-8a13-256acbc27739', 'e80afab1-c8a9-56a9-92e4-0c92bcaaa629', '2026-12-04 06:00:00+00', '2026-12-04 08:43:00+00', 807.41, 'Programado', 163),
	('bc72ad3d-7b42-504b-a9a2-001eb170a438', 'AERO-1119', '602a7307-1a54-59d9-a0e1-238fa4f113ba', '5cdb93fb-9584-55a6-8a13-256acbc27739', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-12-27 11:00:00+00', '2026-12-27 21:05:00+00', 5256.84, 'Programado', 605),
	('5e157a3d-b5a3-5292-b1b7-6cb94353edf8', 'AERO-1120', '5d0f1d20-f259-5ec2-b639-416e500f36d7', 'd6f10e89-a06f-55a9-97cc-5b62fb5b743e', '1650667e-9ae1-5be5-89ae-ec65d07fcf64', '2026-09-21 14:00:00+00', '2026-09-22 00:36:00+00', 5290.50, 'Programado', 636);


SET session_replication_role = DEFAULT;

-- ---------------------------------------------------------------
-- PASO 3: reacomodar secuencias para que los próximos inserts
-- (hechos por la app) no choquen con los IDs fijados a mano
-- ---------------------------------------------------------------
SELECT setval('public.paises_id_seq', (SELECT MAX(id) FROM public.paises));
SELECT setval('public.ciudades_id_seq', (SELECT MAX(id) FROM public.ciudades));
SELECT setval('public.roles_id_seq', (SELECT MAX(id) FROM public.roles));
SELECT setval('public.modelos_aeronave_id_seq', (SELECT MAX(id) FROM public.modelos_aeronave));
SELECT setval('public.tipos_suite_id_seq', (SELECT MAX(id) FROM public.tipos_suite));
SELECT setval('public.servicios_extra_id_seq', (SELECT MAX(id) FROM public.servicios_extra));
SELECT setval('public.seq_numero_vuelo', 1120); -- siguiente disponible tras AERO-1120

COMMIT;