# Mejoras del lado del servidor (Supabase)

Estas mejoras se identificaron en la revisión de lógica de negocio y
requieren SQL. Las que ya están aplicadas viven en `supabase/migrations/`.

## Estado

| Mejora | Estado |
| --- | --- |
| Total de la reserva incluye las tarifas aéreas | ✅ `20260803120000` |
| Perfil en `public.usuarios` al registrarse (arregla el pago) | ✅ `20260803140000` |
| Políticas RLS en las tablas de reserva | ✅ `20260803160000` |
| Creación de reserva transaccional (RPC) | ⏳ pendiente (abajo) |
| Expiración automática de reservas pendientes | ⏳ pendiente (abajo) |
| Correo de confirmación | ⏳ pendiente (abajo) |

## Cómo revertir las políticas RLS

Si tras habilitar RLS algún flujo autenticado falla (reservar, pagar,
cancelar), se puede desactivar sin perder datos ejecutando esto en
Dashboard → SQL Editor. Conviene copiar antes el error exacto de la
consola del navegador, porque indica la tabla y la política involucradas.

```sql
ALTER TABLE public.reservas            DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas_suite      DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas_servicios  DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.boletos             DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos               DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.pasajeros           DISABLE ROW LEVEL SECURITY;
ALTER VIEW  public.v_pasajeros_reserva SET (security_invoker = false);
```

## Pendientes

## 1. Creación de reserva transaccional (crítico)

Hoy la reserva se crea con 4–6 inserts encadenados desde el navegador. Si uno
falla a mitad, quedan filas huérfanas; y dos clientes pueden reservar la misma
suite a la vez (el frontend ya revalida disponibilidad justo antes de crear,
lo que reduce la ventana, pero no la elimina).

La solución correcta es una función RPC que haga todo en una transacción y
verifique la disponibilidad con un bloqueo:

```sql
create or replace function crear_reserva_completa(
  p_usuario_id uuid,
  p_vuelo_id uuid,
  p_suite_id uuid,
  p_estado text,          -- 'Pagada' o 'Pendiente'
  p_pasajeros jsonb,      -- [{nombres, apellidos, pasaporte, ...}]
  p_servicios jsonb,      -- [{servicio_id, precio_total}]
  p_monto_pago numeric
) returns table (reserva_id uuid, codigo_pnr text)
language plpgsql
security definer
as $$
declare
  v_reserva reservas%rowtype;
  v_reserva_suite_id uuid;
  v_pasajero_id uuid;
  v_pax jsonb;
  v_srv jsonb;
begin
  -- Bloquea la suite del vuelo y verifica que siga libre
  perform 1
    from reservas_suite rs
    join reservas r on r.id = rs.reserva_id
   where rs.vuelo_id = p_vuelo_id
     and rs.suite_id = p_suite_id
     and r.estado in ('Pagada', 'Pendiente')
   for update;
  if found then
    raise exception 'SUITE_OCUPADA';
  end if;

  insert into reservas (usuario_id, estado)
  values (p_usuario_id, p_estado)
  returning * into v_reserva;

  insert into reservas_suite (reserva_id, vuelo_id, suite_id, precio_suite)
  select v_reserva.id, p_vuelo_id, p_suite_id, ts.precio_extra
    from suites s join tipos_suite ts on ts.id = s.tipo_suite_id
   where s.id = p_suite_id
  returning id into v_reserva_suite_id;

  for v_pax in select * from jsonb_array_elements(p_pasajeros) loop
    insert into pasajeros (nombres, apellidos, pasaporte, fecha_nacimiento, nacionalidad_id, email_contacto, telefono_contacto)
    values (v_pax->>'nombres', v_pax->>'apellidos', v_pax->>'pasaporte', (v_pax->>'fecha_nacimiento')::date,
            nullif(v_pax->>'nacionalidad_id','')::int, v_pax->>'email_contacto', v_pax->>'telefono_contacto')
    on conflict (pasaporte) do update set nombres = excluded.nombres
    returning id into v_pasajero_id;

    insert into boletos (reserva_suite_id, pasajero_id, tarifa_final)
    select v_reserva_suite_id, v_pasajero_id, v.tarifa_base from vuelos v where v.id = p_vuelo_id;
  end loop;

  for v_srv in select * from jsonb_array_elements(p_servicios) loop
    insert into reservas_servicios (reserva_id, servicio_id, precio_total)
    values (v_reserva.id, (v_srv->>'servicio_id')::uuid, (v_srv->>'precio_total')::numeric);
  end loop;

  insert into pagos (reserva_id, monto, metodo, estado)
  values (v_reserva.id, p_monto_pago, 'Tarjeta Premium', 'Completado');

  return query select v_reserva.id, v_reserva.codigo_pnr;
end;
$$;
```

> Ajustar nombres de columnas/tablas al esquema real antes de ejecutar.
> Idealmente el monto también se **recalcula dentro de la función** (tarifa ×
> pasajeros + suite + extras + 18%) en lugar de confiar en `p_monto_pago`.

En el frontend, `PasoPago.crearReserva()` pasaría a ser una sola llamada:
`supabase.rpc('crear_reserva_completa', {...})`, manejando el error
`SUITE_OCUPADA` con el toast que ya existe.

## 2. Políticas RLS — ✅ aplicado en `20260803160000`

Cada quien ve y modifica lo suyo; el admin (`es_admin()`) ve todo; el rol
anónimo queda bloqueado porque `auth.uid()` es NULL. Verificado: un anónimo
ya no puede insertar reservas ni pagos (error 42501) ni leer pasajeros.

Dos decisiones que conviene recordar:

- **`v_disponibilidad_suites` se dejó sin `security_invoker`** a propósito.
  La vista hace LEFT JOIN contra `reservas_suite` para marcar las suites
  ocupadas; si respetara RLS, cada visitante vería libres las suites
  reservadas por otros y se podrían vender dos veces. La ocupación es
  información pública y no revela quién reservó.
- **`pasajeros` no se acota por dueño**: el alta usa `upsert` por número de
  pasaporte, así que acotarla rompería ese flujo. Se limita a usuarios
  autenticados. Cuando exista la RPC del punto 1, la escritura debería
  pasar solo por ella y esta tabla podría cerrarse del todo.

## 3. Expiración de reservas pendientes (alto)

Una reserva con depósito bloquea la suite indefinidamente. Con la extensión
`pg_cron` (disponible en Supabase):

```sql
select cron.schedule(
  'expirar-reservas-pendientes',
  '0 * * * *',   -- cada hora
  $$ update reservas r
        set estado = 'Cancelada'
      where r.estado = 'Pendiente'
        and r.creado_en < now() - interval '72 hours' $$
);
```

Y mostrar en el frontend la fecha límite ("Vence el …") junto al estado
Pendiente en Mis Itinerarios.

## 4. Correo de confirmación (medio)

Una Edge Function de Supabase (trigger sobre `pagos` insertados o llamada
explícita) que envíe el PNR y el detalle vía Resend/SendGrid. El texto de la
pantalla de éxito ("la bitácora ha sido enviada") ya lo promete.
