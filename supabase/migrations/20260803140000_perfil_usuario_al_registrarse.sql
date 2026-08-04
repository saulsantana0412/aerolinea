-- La función handle_new_user() existía pero NINGÚN trigger la invocaba, así
-- que al registrarse no se creaba la fila en public.usuarios. Como
-- reservas.usuario_id tiene FK contra esa tabla, cualquier intento de pagar
-- fallaba con "violates foreign key constraint reservas_usuario_id_fkey"
-- (el usuario solo veía "Error al procesar emisión segura").

-- Se hace idempotente: si el perfil ya existe, no rompe el registro.
CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  INSERT INTO public.usuarios (id, rol_id, nombres, apellidos)
  VALUES (
    new.id,
    2, -- Rol 2: Cliente
    new.raw_user_meta_data->>'nombres',
    new.raw_user_meta_data->>'apellidos'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS "on_auth_user_created" ON "auth"."users";
CREATE TRIGGER "on_auth_user_created"
  AFTER INSERT ON "auth"."users"
  FOR EACH ROW EXECUTE FUNCTION "public"."handle_new_user"();

-- Backfill: crea el perfil de las cuentas que se registraron sin trigger
INSERT INTO public.usuarios (id, rol_id, nombres, apellidos)
SELECT u.id,
       2,
       u.raw_user_meta_data->>'nombres',
       u.raw_user_meta_data->>'apellidos'
FROM auth.users u
LEFT JOIN public.usuarios pu ON pu.id = u.id
WHERE pu.id IS NULL;
