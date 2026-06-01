-- ==========================================
-- SEED DATA: AEROLÍNEA PREMIUM
-- ==========================================

-- 1. GEOGRAFÍA
INSERT INTO paises (id, nombre, codigo_iso) VALUES 
(1, 'República Dominicana', 'DO'),
(2, 'Estados Unidos', 'US'),
(3, 'España', 'ES'),
(4, 'Francia', 'FR')
ON CONFLICT (id) DO NOTHING;

INSERT INTO ciudades (id, nombre, pais_id) VALUES 
(1, 'Santo Domingo', 1),
(2, 'Punta Cana', 1),
(3, 'Miami', 2),
(4, 'Nueva York', 2),
(5, 'Madrid', 3),
(6, 'París', 4)
ON CONFLICT (id) DO NOTHING;

-- Usamos UUIDs fijos para facilitar las relaciones en el seed
INSERT INTO aeropuertos (id, codigo_iata, nombre, ciudad_id, timezone) VALUES 
('a0000000-0000-0000-0000-000000000001', 'SDQ', 'Aeropuerto Internacional Las Américas', 1, 'America/Santo_Domingo'),
('a0000000-0000-0000-0000-000000000002', 'PUJ', 'Aeropuerto Internacional de Punta Cana', 2, 'America/Santo_Domingo'),
('a0000000-0000-0000-0000-000000000003', 'MIA', 'Miami International Airport', 3, 'America/New_York'),
('a0000000-0000-0000-0000-000000000004', 'JFK', 'John F. Kennedy International Airport', 4, 'America/New_York'),
('a0000000-0000-0000-0000-000000000005', 'MAD', 'Adolfo Suárez Madrid-Barajas', 5, 'Europe/Madrid'),
('a0000000-0000-0000-0000-000000000006', 'CDG', 'Charles de Gaulle Airport', 6, 'Europe/Paris')
ON CONFLICT (id) DO NOTHING;

-- 2. FLOTA Y CABINA PREMIUM
INSERT INTO modelos_aeronave (id, fabricante, modelo) VALUES 
(1, 'Airbus', 'A350-900 Ultra Long Range'),
(2, 'Boeing', '777X Premium'),
(3, 'Airbus', 'A321neo Elite')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tipos_suite (id, nombre, capacidad, precio_extra) VALUES 
(1, 'Suite Individual (The Pod)', 1, 0.00),
(2, 'Suite Doble (Honeymoon)', 2, 250.00),
(3, 'First Class Residence', 2, 800.00)
ON CONFLICT (id) DO NOTHING;

INSERT INTO configuraciones_cabina (id, modelo_aeronave_id, nombre) VALUES 
('c0000000-0000-0000-0000-000000000001', 1, 'Configuración A350 - All Suites'),
('c0000000-0000-0000-0000-000000000002', 2, 'Configuración 777X - Royal Class')
ON CONFLICT (id) DO NOTHING;

-- Insertar Suites para el A350 (c0000000-0000-0000-0000-000000000001)
INSERT INTO suites (configuracion_id, codigo, tipo_suite_id, posicion_x, posicion_y) VALUES 
('c0000000-0000-0000-0000-000000000001', '1A', 1, 1, 1),
('c0000000-0000-0000-0000-000000000001', '1E', 2, 1, 2), -- Doble en el centro
('c0000000-0000-0000-0000-000000000001', '1K', 1, 1, 4),
('c0000000-0000-0000-0000-000000000001', '2A', 1, 2, 1),
('c0000000-0000-0000-0000-000000000001', '2E', 2, 2, 2),
('c0000000-0000-0000-0000-000000000001', '2K', 1, 2, 4);

-- Insertar Aeronaves físicas
INSERT INTO aeronaves (id, matricula, modelo_id, configuracion_cabina_id) VALUES 
('f0000000-0000-0000-0000-000000000001', 'HI-1050', 1, 'c0000000-0000-0000-0000-000000000001'),
('f0000000-0000-0000-0000-000000000002', 'HI-1051', 2, 'c0000000-0000-0000-0000-000000000002')
ON CONFLICT (id) DO NOTHING;

-- 3. VUELOS INICIALES (Programados para los próximos días)
INSERT INTO vuelos (id, numero_vuelo, origen_id, destino_id, aeronave_id, fecha_salida, fecha_llegada, tarifa_base, estado) VALUES 
('c0000000-0000-0000-0000-000000000010', 'AERO-701', 'a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000001', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 2 hours', 450.00, 'Programado'),
('c0000000-0000-0000-0000-000000000020', 'AERO-702', 'a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000001', NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days 4 hours', 580.00, 'Programado'),
('c0000000-0000-0000-0000-000000000030', 'AERO-900', 'a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000005', 'f0000000-0000-0000-0000-000000000002', NOW() + INTERVAL '7 days', NOW() + INTERVAL '7 days 8 hours', 1250.00, 'Programado')
ON CONFLICT (id) DO NOTHING;