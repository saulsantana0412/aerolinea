-- El total de la reserva excluía las tarifas aéreas de los boletos: solo
-- sumaba suites + servicios. Eso hacía que (a) Mis Itinerarios mostrara un
-- total menor a lo que el cliente autorizó en el pago, y (b) el trigger
-- trg_actualizar_estado_reserva_pago marcara como "Pagada" una reserva con
-- solo el depósito del 20%, porque ese depósito (calculado sobre el total
-- real, con tarifas) superaba el total incompleto de la BD.
--
-- Esta migración incluye las tarifas de los boletos en el subtotal y
-- recalcula el total cuando se insertan/eliminan boletos.

CREATE OR REPLACE FUNCTION "public"."actualizar_total_reserva"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    v_reserva_id UUID;
    v_total_suites NUMERIC;
    v_total_servicios NUMERIC;
    v_total_tarifas NUMERIC;
    v_subtotal NUMERIC;
BEGIN
    -- Detectar el ID de la reserva dependiendo de dónde venga el cambio
    IF TG_TABLE_NAME = 'reservas_suite' THEN
        IF TG_OP = 'DELETE' THEN v_reserva_id := OLD.reserva_id; ELSE v_reserva_id := NEW.reserva_id; END IF;
    ELSIF TG_TABLE_NAME = 'reservas_servicios' THEN
        IF TG_OP = 'DELETE' THEN v_reserva_id := OLD.reserva_id; ELSE v_reserva_id := NEW.reserva_id; END IF;
    ELSIF TG_TABLE_NAME = 'boletos' THEN
        -- Los boletos cuelgan de reservas_suite; se resuelve la reserva padre
        SELECT rs.reserva_id INTO v_reserva_id
        FROM reservas_suite rs
        WHERE rs.id = CASE WHEN TG_OP = 'DELETE' THEN OLD.reserva_suite_id ELSE NEW.reserva_suite_id END;
    END IF;

    IF v_reserva_id IS NULL THEN RETURN NULL; END IF;

    -- Calcular sumas (si son nulas, poner 0)
    SELECT COALESCE(SUM(precio_suite), 0) INTO v_total_suites FROM reservas_suite WHERE reserva_id = v_reserva_id;
    SELECT COALESCE(SUM(precio_total), 0) INTO v_total_servicios FROM reservas_servicios WHERE reserva_id = v_reserva_id;
    SELECT COALESCE(SUM(b.tarifa_final), 0) INTO v_total_tarifas
    FROM boletos b
    JOIN reservas_suite rs ON rs.id = b.reserva_suite_id
    WHERE rs.reserva_id = v_reserva_id;

    v_subtotal := v_total_suites + v_total_servicios + v_total_tarifas;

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

-- Recalcular también cuando cambian los boletos (antes solo suites/servicios)
CREATE OR REPLACE TRIGGER "trg_actualizar_total_reserva_boletos"
    AFTER INSERT OR DELETE OR UPDATE ON "public"."boletos"
    FOR EACH ROW EXECUTE FUNCTION "public"."actualizar_total_reserva"();

-- Corregir los totales de reservas existentes con la nueva fórmula
UPDATE reservas r
SET subtotal = calculo.nuevo_subtotal,
    impuestos = calculo.nuevo_subtotal * 0.18,
    total = calculo.nuevo_subtotal * 1.18
FROM (
    SELECT res.id,
           COALESCE((SELECT SUM(rs.precio_suite) FROM reservas_suite rs WHERE rs.reserva_id = res.id), 0)
         + COALESCE((SELECT SUM(sv.precio_total) FROM reservas_servicios sv WHERE sv.reserva_id = res.id), 0)
         + COALESCE((SELECT SUM(b.tarifa_final) FROM boletos b JOIN reservas_suite rs2 ON rs2.id = b.reserva_suite_id WHERE rs2.reserva_id = res.id), 0)
           AS nuevo_subtotal
    FROM reservas res
) AS calculo
WHERE r.id = calculo.id;
