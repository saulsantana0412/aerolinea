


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




























