-- Hasta ahora solo `usuarios` y `vuelos` tenían RLS: con la clave pública
-- cualquiera podía leer datos de otros clientes (nombres, pasaportes) e
-- insertar pagos o reservas falsas desde la consola del navegador.
--
-- Criterio de las políticas: cada quien ve y modifica lo suyo; el admin
-- (rol_id = 1, vía es_admin()) ve todo. Para el rol anónimo auth.uid() es
-- NULL, así que todas las comparaciones fallan y queda bloqueado.
--
-- NOTA IMPORTANTE sobre las vistas:
-- v_disponibilidad_suites hace LEFT JOIN contra reservas_suite para marcar
-- las suites Ocupadas. Se deja SIN security_invoker a propósito: debe seguir
-- ejecutándose con los privilegios de su dueño para que la ocupación sea
-- visible a todos (si no, cada quien vería libres las suites de los demás y
-- se podrían reservar dos veces). La ocupación no revela quién reservó.
-- v_pasajeros_reserva sí pasa a security_invoker porque expone datos
-- personales (nombres, pasaportes) y debe respetar las políticas.

-- ==========================================
-- RESERVAS
-- ==========================================
ALTER TABLE "public"."reservas" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Reservas propias" ON "public"."reservas";
CREATE POLICY "Reservas propias" ON "public"."reservas"
  USING ("usuario_id" = "auth"."uid"() OR "public"."es_admin"())
  WITH CHECK ("usuario_id" = "auth"."uid"() OR "public"."es_admin"());

-- ==========================================
-- RESERVAS_SUITE  (cuelga de una reserva)
-- ==========================================
ALTER TABLE "public"."reservas_suite" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Suites de reservas propias" ON "public"."reservas_suite";
CREATE POLICY "Suites de reservas propias" ON "public"."reservas_suite"
  USING (EXISTS (SELECT 1 FROM "public"."reservas" r WHERE r."id" = "reserva_id"))
  WITH CHECK (EXISTS (SELECT 1 FROM "public"."reservas" r WHERE r."id" = "reserva_id"));

-- ==========================================
-- RESERVAS_SERVICIOS  (cuelga de una reserva)
-- ==========================================
ALTER TABLE "public"."reservas_servicios" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Servicios de reservas propias" ON "public"."reservas_servicios";
CREATE POLICY "Servicios de reservas propias" ON "public"."reservas_servicios"
  USING (EXISTS (SELECT 1 FROM "public"."reservas" r WHERE r."id" = "reserva_id"))
  WITH CHECK (EXISTS (SELECT 1 FROM "public"."reservas" r WHERE r."id" = "reserva_id"));

-- ==========================================
-- BOLETOS  (cuelga de reservas_suite)
-- ==========================================
ALTER TABLE "public"."boletos" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Boletos de reservas propias" ON "public"."boletos";
CREATE POLICY "Boletos de reservas propias" ON "public"."boletos"
  USING (EXISTS (SELECT 1 FROM "public"."reservas_suite" rs WHERE rs."id" = "reserva_suite_id"))
  WITH CHECK (EXISTS (SELECT 1 FROM "public"."reservas_suite" rs WHERE rs."id" = "reserva_suite_id"));

-- ==========================================
-- PAGOS  (cuelga de una reserva)
-- ==========================================
ALTER TABLE "public"."pagos" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Pagos de reservas propias" ON "public"."pagos";
CREATE POLICY "Pagos de reservas propias" ON "public"."pagos"
  USING (EXISTS (SELECT 1 FROM "public"."reservas" r WHERE r."id" = "reserva_id"))
  WITH CHECK (EXISTS (SELECT 1 FROM "public"."reservas" r WHERE r."id" = "reserva_id"));

-- ==========================================
-- PASAJEROS
-- Se comparten por número de pasaporte (el alta usa upsert onConflict), así
-- que no se pueden acotar por dueño sin romper ese flujo. Se limita a
-- usuarios autenticados: el rol anónimo pierde todo acceso.
-- ==========================================
ALTER TABLE "public"."pasajeros" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Pasajeros solo autenticados" ON "public"."pasajeros";
CREATE POLICY "Pasajeros solo autenticados" ON "public"."pasajeros"
  TO "authenticated"
  USING (true)
  WITH CHECK (true);

-- ==========================================
-- VISTA CON DATOS PERSONALES
-- ==========================================
ALTER VIEW "public"."v_pasajeros_reserva" SET (security_invoker = true);
