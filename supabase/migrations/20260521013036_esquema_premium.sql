-- 1. LIMPIEZA TOTAL
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

-- ==========================================
-- 2. GEOGRAFÍA
-- ==========================================
CREATE TABLE paises ( id SERIAL PRIMARY KEY, nombre VARCHAR(100) NOT NULL UNIQUE, codigo_iso CHAR(2) UNIQUE );
CREATE TABLE ciudades ( id SERIAL PRIMARY KEY, nombre VARCHAR(100) NOT NULL, pais_id INT NOT NULL REFERENCES paises(id) );
CREATE TABLE aeropuertos ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), codigo_iata CHAR(3) UNIQUE NOT NULL, nombre VARCHAR(100) NOT NULL, ciudad_id INT NOT NULL REFERENCES ciudades(id), timezone VARCHAR(50) NOT NULL );

-- ==========================================
-- 3. USUARIOS Y ROLES
-- ==========================================
CREATE TABLE roles ( id SERIAL PRIMARY KEY, nombre VARCHAR(50) UNIQUE NOT NULL );
CREATE TABLE usuarios ( id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, rol_id INT NOT NULL REFERENCES roles(id), telefono VARCHAR(20), creado_at TIMESTAMPTZ DEFAULT NOW() );

-- Insertar roles por defecto
INSERT INTO roles (id, nombre) VALUES (1, 'Administrador'), (2, 'Cliente');

-- ==========================================
-- 4. PASAJEROS
-- ==========================================
CREATE TABLE pasajeros ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), nombres VARCHAR(100) NOT NULL, apellidos VARCHAR(100) NOT NULL, fecha_nacimiento DATE NOT NULL, pasaporte VARCHAR(50) UNIQUE NOT NULL, nacionalidad_id INT REFERENCES paises(id), email_contacto VARCHAR(100), telefono_contacto VARCHAR(20) );

-- ==========================================
-- 5. FLOTA Y CABINA PREMIUM
-- ==========================================
CREATE TABLE modelos_aeronave ( id SERIAL PRIMARY KEY, fabricante VARCHAR(50) NOT NULL, modelo VARCHAR(50) NOT NULL );
CREATE TABLE tipos_suite ( id SERIAL PRIMARY KEY, nombre VARCHAR(50) NOT NULL, capacidad INT NOT NULL CHECK (capacidad > 0), precio_extra NUMERIC(10,2) DEFAULT 0 CHECK (precio_extra >= 0) );
CREATE TABLE configuraciones_cabina ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), modelo_aeronave_id INT NOT NULL REFERENCES modelos_aeronave(id), nombre VARCHAR(100) NOT NULL );
CREATE TABLE suites ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), configuracion_id UUID REFERENCES configuraciones_cabina(id) ON DELETE CASCADE, codigo VARCHAR(10) NOT NULL, tipo_suite_id INT NOT NULL REFERENCES tipos_suite(id), posicion_x INT, posicion_y INT, ancho_ui INT DEFAULT 1, alto_ui INT DEFAULT 1, UNIQUE(configuracion_id, codigo) );
CREATE TABLE aeronaves ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), matricula VARCHAR(20) UNIQUE NOT NULL, modelo_id INT NOT NULL REFERENCES modelos_aeronave(id), configuracion_cabina_id UUID NOT NULL REFERENCES configuraciones_cabina(id) );

-- ==========================================
-- 6. VUELOS
-- ==========================================
CREATE TABLE vuelos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero_vuelo VARCHAR(10) NOT NULL,
    origen_id UUID NOT NULL REFERENCES aeropuertos(id),
    destino_id UUID NOT NULL REFERENCES aeropuertos(id),
    aeronave_id UUID NOT NULL REFERENCES aeronaves(id),
    fecha_salida TIMESTAMPTZ NOT NULL,
    fecha_llegada TIMESTAMPTZ NOT NULL,
    tarifa_base NUMERIC(10,2) NOT NULL CHECK (tarifa_base >= 0),
    estado VARCHAR(20) DEFAULT 'Programado' CHECK (estado IN ('Programado', 'En_Vuelo', 'Finalizado', 'Cancelado')),
    CHECK (origen_id <> destino_id),
    CHECK (fecha_llegada > fecha_salida)
);

-- ==========================================
-- 7. RESERVAS Y PAGOS
-- ==========================================
CREATE TABLE reservas ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), codigo_pnr VARCHAR(6) UNIQUE NOT NULL, usuario_id UUID REFERENCES usuarios(id), estado VARCHAR(20) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Pagada', 'Cancelada')), subtotal NUMERIC(10,2), impuestos NUMERIC(10,2), total NUMERIC(10,2), creado_at TIMESTAMPTZ DEFAULT NOW() );
CREATE TABLE reservas_suite ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), reserva_id UUID REFERENCES reservas(id) ON DELETE CASCADE, vuelo_id UUID REFERENCES vuelos(id), suite_id UUID REFERENCES suites(id), precio_suite NUMERIC(10,2) CHECK (precio_suite >= 0), UNIQUE(vuelo_id, suite_id) );
CREATE TABLE boletos ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), reserva_suite_id UUID REFERENCES reservas_suite(id) ON DELETE CASCADE, pasajero_id UUID REFERENCES pasajeros(id), tarifa_final NUMERIC(10,2), UNIQUE(reserva_suite_id, pasajero_id) );
CREATE TABLE pagos ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), reserva_id UUID REFERENCES reservas(id), monto NUMERIC(10,2) NOT NULL CHECK (monto > 0), metodo VARCHAR(50), estado VARCHAR(20) DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Completado', 'Fallido')), fecha TIMESTAMPTZ DEFAULT NOW() );

-- ==========================================
-- 8. TRIGGERS Y FUNCIONES DE NEGOCIO
-- ==========================================
CREATE OR REPLACE FUNCTION generar_codigo_pnr() RETURNS TRIGGER AS $$
BEGIN
    IF NEW.codigo_pnr IS NULL OR NEW.codigo_pnr = '' THEN NEW.codigo_pnr := UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 1, 6)); END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_generar_pnr BEFORE INSERT ON reservas FOR EACH ROW EXECUTE FUNCTION generar_codigo_pnr();

CREATE OR REPLACE FUNCTION actualizar_total_reserva() RETURNS TRIGGER AS $$
DECLARE v_reserva_id UUID;
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN v_reserva_id := NEW.reserva_id;
    ELSIF TG_OP = 'DELETE' THEN v_reserva_id := OLD.reserva_id; END IF;
    UPDATE reservas SET subtotal = (SELECT COALESCE(SUM(precio_suite), 0) FROM reservas_suite WHERE reserva_id = v_reserva_id),
    impuestos = (SELECT COALESCE(SUM(precio_suite), 0) * 0.18 FROM reservas_suite WHERE reserva_id = v_reserva_id),
    total = (SELECT COALESCE(SUM(precio_suite), 0) * 1.18 FROM reservas_suite WHERE reserva_id = v_reserva_id)
    WHERE id = v_reserva_id;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_actualizar_total_reserva AFTER INSERT OR UPDATE OR DELETE ON reservas_suite FOR EACH ROW EXECUTE FUNCTION actualizar_total_reserva();

CREATE OR REPLACE FUNCTION validar_capacidad_suite() RETURNS TRIGGER AS $$
DECLARE v_capacidad INT; v_ocupacion INT;
BEGIN
    SELECT ts.capacidad INTO v_capacidad FROM reservas_suite rs JOIN suites s ON rs.suite_id = s.id JOIN tipos_suite ts ON s.tipo_suite_id = ts.id WHERE rs.id = NEW.reserva_suite_id;
    SELECT COUNT(*) INTO v_ocupacion FROM boletos WHERE reserva_suite_id = NEW.reserva_suite_id;
    IF v_ocupacion >= v_capacidad THEN RAISE EXCEPTION 'Capacidad máxima de la suite alcanzada'; END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_validar_capacidad_suite BEFORE INSERT ON boletos FOR EACH ROW EXECUTE FUNCTION validar_capacidad_suite();

CREATE OR REPLACE FUNCTION actualizar_estado_reserva_pago() RETURNS TRIGGER AS $$
DECLARE v_total NUMERIC; v_pagado NUMERIC;
BEGIN
    SELECT total INTO v_total FROM reservas WHERE id = NEW.reserva_id;
    SELECT COALESCE(SUM(monto), 0) INTO v_pagado FROM pagos WHERE reserva_id = NEW.reserva_id AND estado = 'Completado';
    IF v_pagado >= v_total THEN UPDATE reservas SET estado = 'Pagada' WHERE id = NEW.reserva_id;
    ELSE UPDATE reservas SET estado = 'Pendiente' WHERE id = NEW.reserva_id; END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_actualizar_estado_reserva_pago AFTER INSERT OR UPDATE ON pagos FOR EACH ROW EXECUTE FUNCTION actualizar_estado_reserva_pago();

-- TRIGGER PARA CALCULAR HORA DE LLEGADA Y NUMERO DE VUELO:

CREATE SEQUENCE seq_numero_vuelo START 700 INCREMENT 1;

CREATE OR REPLACE FUNCTION generar_numero_vuelo()
RETURNS TRIGGER AS $$
DECLARE
  nuevo_numero BIGINT;
BEGIN
  IF NEW.numero_vuelo IS NULL OR NEW.numero_vuelo = '' THEN
    nuevo_numero := NEXTVAL('seq_numero_vuelo');
    NEW.numero_vuelo := 'AERO-' || nuevo_numero::TEXT;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

ALTER TABLE vuelos ADD COLUMN duracion_minutos INT CHECK (duracion_minutos > 0);

CREATE OR REPLACE FUNCTION calcular_fecha_llegada()
RETURNS TRIGGER AS $$
BEGIN
  -- Recalcular siempre que se inserte o actualice
  IF NEW.fecha_salida IS NOT NULL AND NEW.duracion_minutos IS NOT NULL THEN
    NEW.fecha_llegada := NEW.fecha_salida + (NEW.duracion_minutos || ' minutes')::INTERVAL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Generar número de vuelo secuencial
CREATE TRIGGER trg_generar_numero_vuelo
BEFORE INSERT ON vuelos
FOR EACH ROW
EXECUTE FUNCTION generar_numero_vuelo();

-- Calcular fecha de llegada automáticamente
CREATE TRIGGER trg_calcular_fecha_llegada
BEFORE INSERT OR UPDATE ON vuelos
FOR EACH ROW
EXECUTE FUNCTION calcular_fecha_llegada();


-- ==========================================
-- 9. VISTAS PARA LA API FRONTEND
-- ==========================================
CREATE VIEW v_disponibilidad_suites AS SELECT v.id AS vuelo_id, s.id AS suite_id, s.codigo, ts.nombre AS tipo_suite, ts.capacidad, s.posicion_x, s.posicion_y, s.alto_ui, CASE WHEN rs.id IS NOT NULL THEN 'Ocupada' ELSE 'Disponible' END AS estado FROM vuelos v JOIN aeronaves a ON v.aeronave_id = a.id JOIN suites s ON s.configuracion_id = a.configuracion_cabina_id JOIN tipos_suite ts ON s.tipo_suite_id = ts.id LEFT JOIN reservas_suite rs ON rs.vuelo_id = v.id AND rs.suite_id = s.id;

CREATE VIEW v_buscador_vuelos AS SELECT v.id AS vuelo_id, v.numero_vuelo,TO_CHAR(v.fecha_salida, 'DD/MM/YYYY HH24:MI') AS fecha_salida, TO_CHAR(v.fecha_llegada, 'DD/MM/YYYY HH24:MI') AS fecha_llegada, v.tarifa_base, v.estado, ori.codigo_iata AS origen_iata, ori.nombre AS origen_aeropuerto, des.codigo_iata AS destino_iata, des.nombre AS destino_aeropuerto, c1.nombre AS ciudad_origen, c2.nombre AS ciudad_destino, ma.fabricante, ma.modelo FROM vuelos v JOIN aeropuertos ori ON v.origen_id = ori.id JOIN aeropuertos des ON v.destino_id = des.id JOIN ciudades c1 ON ori.ciudad_id = c1.id JOIN ciudades c2 ON des.ciudad_id = c2.id JOIN aeronaves a ON v.aeronave_id = a.id JOIN modelos_aeronave ma ON a.modelo_id = ma.id;

CREATE VIEW v_resumen_reservas AS SELECT r.id, r.codigo_pnr, r.estado, r.subtotal, r.impuestos, r.total, r.creado_at, u.id AS usuario_id, COUNT(DISTINCT b.id) AS total_boletos FROM reservas r LEFT JOIN usuarios u ON r.usuario_id = u.id LEFT JOIN reservas_suite rs ON rs.reserva_id = r.id LEFT JOIN boletos b ON b.reserva_suite_id = rs.id GROUP BY r.id, u.id;

-- ==========================================
-- 10. SEGURIDAD, ROLES Y AUTH
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger AS $$
BEGIN
  INSERT INTO public.usuarios (id, rol_id) VALUES (new.id, 2);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

CREATE OR REPLACE FUNCTION es_admin() RETURNS boolean AS $$
BEGIN RETURN (SELECT rol_id = 1 FROM usuarios WHERE id = auth.uid()); END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Permisos base
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO anon, authenticated;

-- Políticas de RLS Críticas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuarios leen su perfil" ON usuarios FOR SELECT USING (auth.uid() = id);

ALTER TABLE vuelos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura publica vuelos" ON vuelos FOR SELECT USING (true);
CREATE POLICY "Admin vuelos" ON vuelos FOR ALL USING (es_admin()) WITH CHECK (es_admin());

