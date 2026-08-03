SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

-- \restrict mXWhbpS0JPRrR0ZD0PJKELJqLr70eNYgcDFPllV9xyL4izI4B8gkd9pFnCvB2Zw

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: custom_oauth_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."users" ("instance_id", "id", "aud", "role", "email", "encrypted_password", "email_confirmed_at", "invited_at", "confirmation_token", "confirmation_sent_at", "recovery_token", "recovery_sent_at", "email_change_token_new", "email_change", "email_change_sent_at", "last_sign_in_at", "raw_app_meta_data", "raw_user_meta_data", "is_super_admin", "created_at", "updated_at", "phone", "phone_confirmed_at", "phone_change", "phone_change_token", "phone_change_sent_at", "email_change_token_current", "email_change_confirm_status", "banned_until", "reauthentication_token", "reauthentication_sent_at", "is_sso_user", "deleted_at", "is_anonymous") VALUES
	('00000000-0000-0000-0000-000000000000', 'b8a31f85-f15e-408f-9409-6f1b3bf6e0f6', 'authenticated', 'authenticated', 'jimenez.duarte05@gmail.com', '$2a$10$oAfOEmCSManEhFWoLs7gSuzh3ObRFScWSxczEuyftd186jHS07GoC', '2026-06-03 00:18:38.98601+00', NULL, '', '2026-06-03 00:18:22.787529+00', '', NULL, '', '', NULL, '2026-06-03 00:24:11.268038+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "b8a31f85-f15e-408f-9409-6f1b3bf6e0f6", "email": "jimenez.duarte05@gmail.com", "nombres": "kevin", "apellidos": "jimenez", "email_verified": true, "phone_verified": false}', NULL, '2026-06-03 00:18:22.78267+00', '2026-06-03 00:24:11.281969+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '59582ca9-cc70-4613-bc51-61eb90be811a', 'authenticated', 'authenticated', 'nerocarrascoangeluis@gmail.com', '$2a$10$.JnnHjcLLFs8ivxxImx9f.VfSFgZLjjQQ/gb7FJr7OGIjvLBl/2aC', '2026-06-03 00:20:40.476267+00', NULL, '', '2026-06-03 00:17:36.818724+00', '', NULL, '', '', NULL, '2026-06-05 12:48:13.374115+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "59582ca9-cc70-4613-bc51-61eb90be811a", "email": "nerocarrascoangeluis@gmail.com", "nombres": "Angel ", "apellidos": "Nero", "email_verified": true, "phone_verified": false}', NULL, '2026-06-03 00:17:36.738709+00', '2026-06-05 14:26:44.598367+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'a9783b52-185a-4364-9826-1e3b837f1aa9', 'authenticated', 'authenticated', 'arvinsmojica08@gmail.com', '$2a$10$bn/D6GSqzmdYeTHIm/tBEeD5/YzVYV4GRamRIlHqyqQRyqlOoDLGO', '2026-06-09 23:59:18.178839+00', NULL, '', '2026-06-09 23:58:09.092034+00', '', NULL, '', '', NULL, '2026-06-09 23:59:18.192995+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "a9783b52-185a-4364-9826-1e3b837f1aa9", "email": "arvinsmojica08@gmail.com", "nombres": "kevin ", "apellidos": "elcompa ", "email_verified": true, "phone_verified": false}', NULL, '2026-06-09 23:58:09.012697+00', '2026-06-09 23:59:18.245713+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '716cd2e3-287a-44f1-991d-d422d19feecb', 'authenticated', 'authenticated', 'saulsantan0412@gmail.com', '$2a$10$aoBUf9XcntuKkx/oVCwWaO8if5T6UXcRlN3zWzsSioUEZ6mCg0snq', '2026-05-23 14:47:33.859238+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-07-14 01:02:03.273407+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "716cd2e3-287a-44f1-991d-d422d19feecb", "email": "saulsantan0412@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2026-05-23 14:47:21.885899+00', '2026-07-14 01:02:29.491478+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'c63eb6e8-84c5-4381-8036-d24623adff9f', 'authenticated', 'authenticated', 'saulsantan04@gmail.com', '$2a$10$BezO/1CpcxAeJZfVOjRHSekUPQZw/dA0Em6OIKX4aQ7L0kslHs.zK', '2026-07-13 00:24:19.465329+00', NULL, '', '2026-07-13 00:23:51.583075+00', '', NULL, '', '', NULL, '2026-07-14 01:02:46.320127+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "c63eb6e8-84c5-4381-8036-d24623adff9f", "email": "saulsantan04@gmail.com", "nombres": "prueba", "apellidos": "prueba", "email_verified": true, "phone_verified": false}', NULL, '2026-07-13 00:23:51.541867+00', '2026-07-14 01:02:46.322826+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false);


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."identities" ("provider_id", "user_id", "identity_data", "provider", "last_sign_in_at", "created_at", "updated_at", "id") VALUES
	('716cd2e3-287a-44f1-991d-d422d19feecb', '716cd2e3-287a-44f1-991d-d422d19feecb', '{"sub": "716cd2e3-287a-44f1-991d-d422d19feecb", "email": "saulsantan0412@gmail.com", "email_verified": true, "phone_verified": false}', 'email', '2026-05-23 14:47:21.905802+00', '2026-05-23 14:47:21.905848+00', '2026-05-23 14:47:21.905848+00', '34887585-338d-4973-a2e7-28b22b2a2a10'),
	('b8a31f85-f15e-408f-9409-6f1b3bf6e0f6', 'b8a31f85-f15e-408f-9409-6f1b3bf6e0f6', '{"sub": "b8a31f85-f15e-408f-9409-6f1b3bf6e0f6", "email": "jimenez.duarte05@gmail.com", "nombres": "kevin", "apellidos": "jimenez", "email_verified": true, "phone_verified": false}', 'email', '2026-06-03 00:18:22.785427+00', '2026-06-03 00:18:22.78547+00', '2026-06-03 00:18:22.78547+00', '394ccce8-e032-4ec3-903e-c2bdb45fb043'),
	('59582ca9-cc70-4613-bc51-61eb90be811a', '59582ca9-cc70-4613-bc51-61eb90be811a', '{"sub": "59582ca9-cc70-4613-bc51-61eb90be811a", "email": "nerocarrascoangeluis@gmail.com", "nombres": "Angel ", "apellidos": "Nero", "email_verified": true, "phone_verified": false}', 'email', '2026-06-03 00:17:36.808081+00', '2026-06-03 00:17:36.808132+00', '2026-06-03 00:17:36.808132+00', 'a5f37058-be7b-4335-99aa-6664206a10b0'),
	('a9783b52-185a-4364-9826-1e3b837f1aa9', 'a9783b52-185a-4364-9826-1e3b837f1aa9', '{"sub": "a9783b52-185a-4364-9826-1e3b837f1aa9", "email": "arvinsmojica08@gmail.com", "nombres": "kevin ", "apellidos": "elcompa ", "email_verified": true, "phone_verified": false}', 'email', '2026-06-09 23:58:09.082291+00', '2026-06-09 23:58:09.082341+00', '2026-06-09 23:58:09.082341+00', '854f1a1c-dfa9-4212-b6c9-eec8b3158db6'),
	('c63eb6e8-84c5-4381-8036-d24623adff9f', 'c63eb6e8-84c5-4381-8036-d24623adff9f', '{"sub": "c63eb6e8-84c5-4381-8036-d24623adff9f", "email": "saulsantan04@gmail.com", "nombres": "prueba", "apellidos": "prueba", "email_verified": true, "phone_verified": false}', 'email', '2026-07-13 00:23:51.575851+00', '2026-07-13 00:23:51.575907+00', '2026-07-13 00:23:51.575907+00', '253430be-a9c7-482d-9b47-4c151c506991');


--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_clients; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."sessions" ("id", "user_id", "created_at", "updated_at", "factor_id", "aal", "not_after", "refreshed_at", "user_agent", "ip", "tag", "oauth_client_id", "refresh_token_hmac_key", "refresh_token_counter", "scopes") VALUES
	('ae203fdf-e45c-4cdd-b2a5-48c3916fb16b', '59582ca9-cc70-4613-bc51-61eb90be811a', '2026-06-05 12:48:13.375259+00', '2026-06-05 14:26:44.612332+00', NULL, 'aal1', NULL, '2026-06-05 14:26:44.612224', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36 Edg/148.0.0.0', '200.26.171.226', NULL, NULL, NULL, NULL, NULL),
	('efbf4bd3-7e43-4d33-8d79-5e0c1917e39d', 'a9783b52-185a-4364-9826-1e3b837f1aa9', '2026-06-09 23:59:18.196706+00', '2026-06-09 23:59:18.196706+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '172.253.15.231', NULL, NULL, NULL, NULL, NULL),
	('5f6308db-4340-418f-8fd6-c06d42c6a7b4', 'c63eb6e8-84c5-4381-8036-d24623adff9f', '2026-07-14 01:02:46.320311+00', '2026-07-14 01:02:46.320311+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36 Edg/150.0.0.0', '186.149.219.245', NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."mfa_amr_claims" ("session_id", "created_at", "updated_at", "authentication_method", "id") VALUES
	('ae203fdf-e45c-4cdd-b2a5-48c3916fb16b', '2026-06-05 12:48:13.409297+00', '2026-06-05 12:48:13.409297+00', 'password', 'd97519eb-a042-43cf-884e-0a7e3f7cf538'),
	('efbf4bd3-7e43-4d33-8d79-5e0c1917e39d', '2026-06-09 23:59:18.246327+00', '2026-06-09 23:59:18.246327+00', 'otp', 'd08f62e4-13b4-49ed-a45a-31846d36639b'),
	('5f6308db-4340-418f-8fd6-c06d42c6a7b4', '2026-07-14 01:02:46.323313+00', '2026-07-14 01:02:46.323313+00', 'password', 'b3759bcc-dd59-49c1-ad02-6674e324cd9f');


--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_authorizations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_client_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_consents; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."refresh_tokens" ("instance_id", "id", "token", "user_id", "revoked", "created_at", "updated_at", "parent", "session_id") VALUES
	('00000000-0000-0000-0000-000000000000', 62, 'p4ijur7pcvcz', '59582ca9-cc70-4613-bc51-61eb90be811a', true, '2026-06-05 12:48:13.39923+00', '2026-06-05 14:26:44.572293+00', NULL, 'ae203fdf-e45c-4cdd-b2a5-48c3916fb16b'),
	('00000000-0000-0000-0000-000000000000', 63, 'gkwtpaxijvzw', '59582ca9-cc70-4613-bc51-61eb90be811a', false, '2026-06-05 14:26:44.589135+00', '2026-06-05 14:26:44.589135+00', 'p4ijur7pcvcz', 'ae203fdf-e45c-4cdd-b2a5-48c3916fb16b'),
	('00000000-0000-0000-0000-000000000000', 64, 'flpepx7sqe5r', 'a9783b52-185a-4364-9826-1e3b837f1aa9', false, '2026-06-09 23:59:18.223208+00', '2026-06-09 23:59:18.223208+00', NULL, 'efbf4bd3-7e43-4d33-8d79-5e0c1917e39d'),
	('00000000-0000-0000-0000-000000000000', 83, 'v5emtye6gc3o', 'c63eb6e8-84c5-4381-8036-d24623adff9f', false, '2026-07-14 01:02:46.321573+00', '2026-07-14 01:02:46.321573+00', NULL, '5f6308db-4340-418f-8fd6-c06d42c6a7b4');


--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: webauthn_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: webauthn_credentials; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: modelos_aeronave; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."modelos_aeronave" ("id", "fabricante", "modelo") VALUES
	(1, 'Airbus', 'A350-900 Ultra Long Range'),
	(2, 'Boeing', '777X Premium'),
	(3, 'Airbus', 'A321neo Elite');


--
-- Data for Name: configuraciones_cabina; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."configuraciones_cabina" ("id", "modelo_aeronave_id", "nombre") VALUES
	('c0000000-0000-0000-0000-000000000001', 1, 'Configuración A350 - All Suites'),
	('c0000000-0000-0000-0000-000000000002', 2, 'Configuración 777X - Royal Class');


--
-- Data for Name: aeronaves; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."aeronaves" ("id", "matricula", "modelo_id", "configuracion_cabina_id") VALUES
	('f0000000-0000-0000-0000-000000000001', 'HI-1050', 1, 'c0000000-0000-0000-0000-000000000001'),
	('f0000000-0000-0000-0000-000000000002', 'HI-1051', 2, 'c0000000-0000-0000-0000-000000000002');


--
-- Data for Name: paises; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."paises" ("id", "nombre", "codigo_iso") VALUES
	(1, 'República Dominicana', 'DO'),
	(2, 'Estados Unidos', 'US'),
	(3, 'España', 'ES'),
	(4, 'Francia', 'FR');


--
-- Data for Name: ciudades; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."ciudades" ("id", "nombre", "pais_id") VALUES
	(1, 'Santo Domingo', 1),
	(2, 'Punta Cana', 1),
	(3, 'Miami', 2),
	(4, 'Nueva York', 2),
	(5, 'Madrid', 3),
	(6, 'París', 4);


--
-- Data for Name: aeropuertos; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."aeropuertos" ("id", "codigo_iata", "nombre", "ciudad_id", "timezone") VALUES
	('a0000000-0000-0000-0000-000000000001', 'SDQ', 'Aeropuerto Internacional Las Américas', 1, 'America/Santo_Domingo'),
	('a0000000-0000-0000-0000-000000000002', 'PUJ', 'Aeropuerto Internacional de Punta Cana', 2, 'America/Santo_Domingo'),
	('a0000000-0000-0000-0000-000000000003', 'MIA', 'Miami International Airport', 3, 'America/New_York'),
	('a0000000-0000-0000-0000-000000000004', 'JFK', 'John F. Kennedy International Airport', 4, 'America/New_York'),
	('a0000000-0000-0000-0000-000000000005', 'MAD', 'Adolfo Suárez Madrid-Barajas', 5, 'Europe/Madrid'),
	('a0000000-0000-0000-0000-000000000006', 'CDG', 'Charles de Gaulle Airport', 6, 'Europe/Paris');


--
-- Data for Name: pasajeros; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."pasajeros" ("id", "nombres", "apellidos", "fecha_nacimiento", "pasaporte", "nacionalidad_id", "email_contacto", "telefono_contacto") VALUES
	('325db061-aa7c-44a7-9052-ab2ac4a3d152', 'Juan', 'Perez', '1998-03-04', 'RD123455', 1, 'juan@gmail.com', '123312321'),
	('b9a6b174-07c8-45bf-84dc-3a60cc642e6a', 'sdas', 'asddas', '1990-02-01', 'RD123453', 1, NULL, NULL),
	('070e55a9-c4a2-4164-b9e9-b2f7848d9576', 'q', 'q', '2026-05-28', 'q', 4, NULL, NULL),
	('0bf12b26-07dc-4e47-ad38-d0f999f2b3fa', 'kevin', 'jimenez', '2029-12-02', '000', 1, 'jimenez.duarte05@gmail.com', '8294257350'),
	('1dffac04-6b8d-471f-89c6-abdcf9a0ef1a', 'jose', 'jimenez', '2029-11-02', '001', 1, NULL, NULL),
	('1c169941-0f30-48a9-bae3-7739ed414084', 'Angel ', 'Nero', '2026-06-29', '3242342342345', 2, 'Nerocarrascoangeluis@gmail.com', '8297809514'),
	('70d0ceac-55a6-4257-8166-49ac43acebe2', 'FULANO MENGANO', 'Mezquita vosquez', '2026-06-17', '1102', 4, 'mengao@gmail.com', '8297540987'),
	('8e024b18-54f2-4ae1-820a-e4e427090f46', 'kevin ', 'compa', '2026-07-11', '1234567890', 3, 'arvinsmojica08@gmail.com', '`1234567890'),
	('4cbcc90b-be5f-45f1-b6a1-9ba985355137', 'a', 'a', '2003-02-26', 'a', 1, 'saulsantan0412@gmail.com', '8098900780'),
	('77859849-5e9b-4aa4-a8c0-134bc96c0c17', 'as', 'sa', '2004-01-12', '123213123123', 1, 'asdasd', 'asdasd'),
	('175c5e77-0842-4de6-9614-1bdae52cb6d1', 'Saul', 'Santana', '2004-12-01', 'A12341', 1, 'sssda@gmail.com', '809-002-1231'),
	('6c44c09a-7105-4b66-a634-6057557a96ee', 'saul', 'santana', '2004-12-01', 'A2212321', 1, 'saulsantan0412@gmail.com', '809 890 9989');


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."roles" ("id", "nombre") VALUES
	(1, 'Administrador'),
	(2, 'Cliente');


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."usuarios" ("id", "rol_id", "telefono", "creado_at", "nombres", "apellidos") VALUES
	('716cd2e3-287a-44f1-991d-d422d19feecb', 1, NULL, '2026-05-23 14:47:21.883954+00', NULL, NULL),
	('59582ca9-cc70-4613-bc51-61eb90be811a', 2, NULL, '2026-06-03 00:17:36.738317+00', 'Angel ', 'Nero'),
	('b8a31f85-f15e-408f-9409-6f1b3bf6e0f6', 2, NULL, '2026-06-03 00:18:22.782323+00', 'kevin', 'jimenez'),
	('a9783b52-185a-4364-9826-1e3b837f1aa9', 2, NULL, '2026-06-09 23:58:09.012354+00', 'kevin ', 'elcompa '),
	('c63eb6e8-84c5-4381-8036-d24623adff9f', 2, NULL, '2026-07-13 00:23:51.540956+00', 'prueba', 'prueba');


--
-- Data for Name: reservas; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."reservas" ("id", "codigo_pnr", "usuario_id", "estado", "subtotal", "impuestos", "total", "creado_at") VALUES
	('af2956cb-1faa-4bec-8c17-7d3d48e8eac8', '5618BB', '716cd2e3-287a-44f1-991d-d422d19feecb', 'Pagada', 2510.00, 451.80, 2961.80, '2026-05-23 23:37:08.871619+00'),
	('5745e766-8ad9-4efa-8d18-02c7f5053eca', 'CD9739', '716cd2e3-287a-44f1-991d-d422d19feecb', 'Pagada', 2170.00, 390.60, 2560.60, '2026-06-01 00:24:23.977216+00'),
	('fd48d1d9-1323-48ae-83f1-c4b15eb829b5', '6A907E', '716cd2e3-287a-44f1-991d-d422d19feecb', 'Pagada', NULL, NULL, NULL, '2026-05-23 23:37:31.610922+00'),
	('d25ce266-2d68-4084-bc0b-3c614d9aab09', 'AA0307', 'b8a31f85-f15e-408f-9409-6f1b3bf6e0f6', 'Pagada', 1650.00, 297.00, 1947.00, '2026-06-03 00:21:28.161009+00'),
	('3b30a92b-fbdb-4557-9c3a-9740cb1971e3', '801E29', '59582ca9-cc70-4613-bc51-61eb90be811a', 'Pagada', 850.00, 153.00, 1003.00, '2026-06-03 00:23:13.986159+00'),
	('3a513707-c0bd-40ef-8434-44e400567853', 'B3C990', 'b8a31f85-f15e-408f-9409-6f1b3bf6e0f6', 'Pagada', 150.00, 27.00, 177.00, '2026-06-03 00:31:30.758937+00'),
	('d7570510-216b-4c84-bb90-d6d9380366c8', '692B08', '716cd2e3-287a-44f1-991d-d422d19feecb', 'Pagada', 95.00, 17.10, 112.10, '2026-06-10 00:03:27.344163+00'),
	('ffbefba6-5d75-4fd3-b36a-7cf3aba60e49', 'C1FF35', '716cd2e3-287a-44f1-991d-d422d19feecb', 'Pagada', 1050.00, 189.00, 1239.00, '2026-07-03 23:32:05.06663+00'),
	('5730ffc8-c9ea-4204-b705-51fb8c0b220c', '78E42A', '716cd2e3-287a-44f1-991d-d422d19feecb', 'Pagada', 1200.00, 216.00, 1416.00, '2026-07-11 14:49:11.623989+00'),
	('59250cf8-c318-462c-a736-5bd92fef3b00', '8500D5', '716cd2e3-287a-44f1-991d-d422d19feecb', 'Pagada', 470.00, 84.60, 554.60, '2026-07-13 00:14:19.380304+00'),
	('036db6cc-e767-4804-b320-a2edd68792a1', '523CF4', 'c63eb6e8-84c5-4381-8036-d24623adff9f', 'Pagada', 320.00, 57.60, 377.60, '2026-07-13 01:39:42.921272+00');


--
-- Data for Name: tipos_suite; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."tipos_suite" ("id", "nombre", "capacidad", "precio_extra") VALUES
	(1, 'Single Pod', 1, 0.00),
	(2, 'Honeymoon Suite', 2, 250.00),
	(3, 'First Class Residence', 2, 800.00),
	(4, 'Family Suite', 4, 400.00),
	(5, 'Vertical Sleeper Pod', 1, 150.00);


--
-- Data for Name: suites; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."suites" ("id", "configuracion_id", "codigo", "tipo_suite_id", "posicion_x", "posicion_y", "alto_ui") VALUES
	('0eb20413-073f-404d-b024-a16f534ecaa8', 'c0000000-0000-0000-0000-000000000001', '1A', 3, 1, 1, 2),
	('a02de43d-105e-4be3-99a2-478d1c620222', 'c0000000-0000-0000-0000-000000000001', '1K', 3, 1, 3, 2),
	('f5e9d62e-94f1-4bca-a814-e4f179067ad1', 'c0000000-0000-0000-0000-000000000001', '3A', 1, 3, 1, 1),
	('8bccea97-a14f-4ead-9fb3-7a837f3d00bc', 'c0000000-0000-0000-0000-000000000001', '3K', 1, 3, 3, 1),
	('fcaf53da-4b3f-4046-9d06-0c753d63b612', 'c0000000-0000-0000-0000-000000000001', '4A', 1, 4, 1, 1),
	('9757c2e7-2b93-46d6-8825-6fe76b291257', 'c0000000-0000-0000-0000-000000000001', '4K', 1, 4, 3, 1),
	('a3fd961e-9c1c-436c-bd8a-5c6adba5e907', 'c0000000-0000-0000-0000-000000000001', '5A', 1, 5, 1, 1),
	('8e7d2f33-07eb-4277-80f6-35ef5bc40f1a', 'c0000000-0000-0000-0000-000000000001', '5K', 1, 5, 3, 1);


--
-- Data for Name: vuelos; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."vuelos" ("id", "numero_vuelo", "origen_id", "destino_id", "aeronave_id", "fecha_salida", "fecha_llegada", "tarifa_base", "estado", "duracion_minutos") VALUES
	('c0000000-0000-0000-0000-000000000010', 'AERO-701', 'a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000001', '2026-05-24 14:44:02.7438+00', '2026-05-24 16:44:02.7438+00', 450.00, 'Programado', NULL),
	('c0000000-0000-0000-0000-000000000020', 'AERO-702', 'a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000001', '2026-05-26 14:44:02.7438+00', '2026-05-26 18:44:02.7438+00', 580.00, 'Programado', NULL),
	('c0000000-0000-0000-0000-000000000030', 'AERO-900', 'a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000005', 'f0000000-0000-0000-0000-000000000002', '2026-05-30 14:44:02.7438+00', '2026-05-30 22:44:02.7438+00', 1250.00, 'Programado', NULL),
	('1fc5fd16-c069-4651-bb39-3cd8958d8ed2', 'AERO-701', 'a0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000006', 'f0000000-0000-0000-0000-000000000002', '2027-06-02 12:24:00+00', '2027-06-02 16:24:00+00', 3200.00, 'Programado', 240),
	('02067a75-f73b-46bb-a31d-878d84e1861a', 'AERO-702', 'a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000002', '2026-06-21 03:24:00+00', '2026-06-21 04:24:00+00', 30.00, 'Programado', 60),
	('849e0c96-96cc-4ba3-a9c5-879629c04e27', 'AERO-700', 'a0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000001', '2026-05-22 23:12:00+00', '2026-05-23 03:12:00+00', 550.00, 'Programado', 240);


--
-- Data for Name: reservas_suite; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."reservas_suite" ("id", "reserva_id", "vuelo_id", "suite_id", "precio_suite") VALUES
	('0e4ddc48-5c3b-4eb3-9aa9-3e9027052ed6', 'af2956cb-1faa-4bec-8c17-7d3d48e8eac8', 'c0000000-0000-0000-0000-000000000010', 'a02de43d-105e-4be3-99a2-478d1c620222', 800.00),
	('547752ba-caab-4239-938f-26efe7c34d3e', '5745e766-8ad9-4efa-8d18-02c7f5053eca', '849e0c96-96cc-4ba3-a9c5-879629c04e27', 'a02de43d-105e-4be3-99a2-478d1c620222', 800.00),
	('a9ba0b48-e6ce-44eb-8bf0-eb56e3422489', 'd25ce266-2d68-4084-bc0b-3c614d9aab09', '849e0c96-96cc-4ba3-a9c5-879629c04e27', '0eb20413-073f-404d-b024-a16f534ecaa8', 800.00),
	('237a2407-20db-44a6-bca3-5a7115b6a42c', '3b30a92b-fbdb-4557-9c3a-9740cb1971e3', '849e0c96-96cc-4ba3-a9c5-879629c04e27', '8bccea97-a14f-4ead-9fb3-7a837f3d00bc', 0.00),
	('5a691bd8-fcb1-4771-ab81-e3e67c6da558', '3a513707-c0bd-40ef-8434-44e400567853', '849e0c96-96cc-4ba3-a9c5-879629c04e27', 'f5e9d62e-94f1-4bca-a814-e4f179067ad1', 0.00),
	('90c32a7d-62ce-4a7c-8342-1388e15b7115', 'd7570510-216b-4c84-bb90-d6d9380366c8', '849e0c96-96cc-4ba3-a9c5-879629c04e27', '8e7d2f33-07eb-4277-80f6-35ef5bc40f1a', 0.00),
	('e94c2c4e-9c2b-48ee-bfb8-660539e00d09', 'ffbefba6-5d75-4fd3-b36a-7cf3aba60e49', '849e0c96-96cc-4ba3-a9c5-879629c04e27', '9757c2e7-2b93-46d6-8825-6fe76b291257', 0.00),
	('9e062aa3-28af-4dbd-8a2b-5836ef71eca0', '5730ffc8-c9ea-4204-b705-51fb8c0b220c', 'c0000000-0000-0000-0000-000000000010', 'f5e9d62e-94f1-4bca-a814-e4f179067ad1', 0.00),
	('103b203f-8e8a-4367-a10d-649f56b27729', '59250cf8-c318-462c-a736-5bd92fef3b00', '849e0c96-96cc-4ba3-a9c5-879629c04e27', 'fcaf53da-4b3f-4046-9d06-0c753d63b612', 0.00),
	('6490dbf3-b202-48c1-a4cd-2175639298be', '036db6cc-e767-4804-b320-a2edd68792a1', 'c0000000-0000-0000-0000-000000000020', '8bccea97-a14f-4ead-9fb3-7a837f3d00bc', 0.00);


--
-- Data for Name: boletos; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."boletos" ("id", "reserva_suite_id", "pasajero_id", "tarifa_final") VALUES
	('19e01850-95ca-485b-99d3-6904867106af', '0e4ddc48-5c3b-4eb3-9aa9-3e9027052ed6', '325db061-aa7c-44a7-9052-ab2ac4a3d152', 450.00),
	('af9d72ac-5f04-4dc8-acba-2b88dbb033dc', '0e4ddc48-5c3b-4eb3-9aa9-3e9027052ed6', 'b9a6b174-07c8-45bf-84dc-3a60cc642e6a', 450.00),
	('87e386ba-10a1-434d-86e6-b70cc9bff96a', '547752ba-caab-4239-938f-26efe7c34d3e', '4cbcc90b-be5f-45f1-b6a1-9ba985355137', 500.00),
	('ffa07e72-69f2-423b-b0ab-981094496622', '547752ba-caab-4239-938f-26efe7c34d3e', '070e55a9-c4a2-4164-b9e9-b2f7848d9576', 500.00),
	('f582b3d7-a234-4f6e-90f9-cf78a4d6b6be', 'a9ba0b48-e6ce-44eb-8bf0-eb56e3422489', '0bf12b26-07dc-4e47-ad38-d0f999f2b3fa', 500.00),
	('98f3acaf-f497-44e5-9c27-419eabae9f11', 'a9ba0b48-e6ce-44eb-8bf0-eb56e3422489', '1dffac04-6b8d-471f-89c6-abdcf9a0ef1a', 500.00),
	('b3f433d9-f3ab-4a63-83b7-6b829114cbd4', '237a2407-20db-44a6-bca3-5a7115b6a42c', '1c169941-0f30-48a9-bae3-7739ed414084', 500.00),
	('58072620-aea6-45cb-a574-c4c1be788336', '5a691bd8-fcb1-4771-ab81-e3e67c6da558', '70d0ceac-55a6-4257-8166-49ac43acebe2', 500.00),
	('8948dd4b-22a1-4721-b0d8-f1ba6ec35067', '90c32a7d-62ce-4a7c-8342-1388e15b7115', '8e024b18-54f2-4ae1-820a-e4e427090f46', 500.00),
	('8e8935d5-bad0-46ce-b272-6e4556def878', 'e94c2c4e-9c2b-48ee-bfb8-660539e00d09', '4cbcc90b-be5f-45f1-b6a1-9ba985355137', 550.00),
	('e1a710c8-98e6-4367-99f2-e24c5a49d6fd', '9e062aa3-28af-4dbd-8a2b-5836ef71eca0', '77859849-5e9b-4aa4-a8c0-134bc96c0c17', 450.00),
	('1959bfcf-cd4b-470a-8075-c7dc1f385f40', '103b203f-8e8a-4367-a10d-649f56b27729', '175c5e77-0842-4de6-9614-1bdae52cb6d1', 550.00),
	('9551f350-72b7-4344-93a2-d020d3bbce02', '6490dbf3-b202-48c1-a4cd-2175639298be', '6c44c09a-7105-4b66-a634-6057557a96ee', 580.00);


--
-- Data for Name: pagos; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."pagos" ("id", "reserva_id", "monto", "metodo", "estado", "fecha") VALUES
	('ea22824c-d8b4-42ec-b42e-003820f0d5bd', 'af2956cb-1faa-4bec-8c17-7d3d48e8eac8', 3492.80, 'Tarjeta de Crédito', 'Completado', '2026-05-23 23:37:10.052508+00'),
	('795c4289-797e-4b4b-b269-3d1f96eb62e3', '5745e766-8ad9-4efa-8d18-02c7f5053eca', 3150.60, 'Tarjeta Premium', 'Completado', '2026-06-01 00:24:25.31106+00'),
	('c3d10c7f-8476-4b9e-8f6e-eaff61b3cae5', 'd25ce266-2d68-4084-bc0b-3c614d9aab09', 2537.00, 'Tarjeta Premium', 'Completado', '2026-06-03 00:21:29.326461+00'),
	('297f2d4e-cec8-4068-bb58-1f2ac357dcd0', '3b30a92b-fbdb-4557-9c3a-9740cb1971e3', 1593.00, 'Tarjeta Premium', 'Completado', '2026-06-03 00:23:14.813227+00'),
	('b45f78f1-5524-41da-afe4-f22ef938004a', '3a513707-c0bd-40ef-8434-44e400567853', 767.00, 'Tarjeta Premium', 'Completado', '2026-06-03 00:31:31.406402+00'),
	('4581b13a-fc8e-4f89-96eb-c34f2656409d', 'd7570510-216b-4c84-bb90-d6d9380366c8', 702.10, 'Tarjeta Premium', 'Completado', '2026-06-10 00:03:28.342772+00'),
	('3a2a2b6a-0250-4802-a965-ded44bdc7545', 'ffbefba6-5d75-4fd3-b36a-7cf3aba60e49', 1888.00, 'Tarjeta Premium', 'Completado', '2026-07-03 23:32:05.97893+00'),
	('0487a850-6caa-4769-9ca0-c9495e800cb1', '5730ffc8-c9ea-4204-b705-51fb8c0b220c', 1947.00, 'Tarjeta Premium', 'Completado', '2026-07-11 14:49:12.45665+00'),
	('03792697-5412-4628-adc8-e5457942f7dd', '59250cf8-c318-462c-a736-5bd92fef3b00', 1203.60, 'Tarjeta Premium', 'Completado', '2026-07-13 00:14:20.292193+00'),
	('63395d3d-8842-46b8-aeaf-2a0548a71093', '036db6cc-e767-4804-b320-a2edd68792a1', 1062.00, 'Tarjeta Premium', 'Completado', '2026-07-13 01:39:43.789693+00');


--
-- Data for Name: servicios_extra; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."servicios_extra" ("id", "nombre", "descripcion", "precio", "tipo_cobro") VALUES
	(1, 'Traslado en Chófer (Black Car)', 'Recogida y traslado en vehículo de lujo (Clase S o similar).', 150.00, 'Por Reserva'),
	(2, 'Traslado en Helicóptero', 'Vuelo directo a la pista desde el helipuerto urbano.', 850.00, 'Por Reserva'),
	(3, 'Equipaje Puerta a Puerta', 'Recogemos tus maletas en casa y te esperan en el hotel.', 120.00, 'Por Reserva'),
	(4, 'Menú Michelin Exclusivo', 'Selección gastronómica de 5 tiempos preparada por chef privado.', 200.00, 'Por Pasajero'),
	(5, 'Seguro Élite Global', 'Cobertura médica ilimitada y cancelación sin penalización.', 95.00, 'Por Pasajero');


--
-- Data for Name: reservas_servicios; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."reservas_servicios" ("id", "reserva_id", "servicio_id", "cantidad", "precio_total") VALUES
	('834d4743-4176-4bed-9818-1362edaa7ec6', 'af2956cb-1faa-4bec-8c17-7d3d48e8eac8', 2, 1, 850.00),
	('85889b7d-cb5b-4056-a316-31de6a291573', 'af2956cb-1faa-4bec-8c17-7d3d48e8eac8', 4, 1, 400.00),
	('3c4340f2-6545-4a85-8e32-717697f7aeca', 'af2956cb-1faa-4bec-8c17-7d3d48e8eac8', 3, 1, 120.00),
	('e2415250-eb7c-49df-b2f2-b0c5a98e1c60', 'af2956cb-1faa-4bec-8c17-7d3d48e8eac8', 1, 1, 150.00),
	('d939ad3d-c974-44d8-a1e0-56b9e9608d28', 'af2956cb-1faa-4bec-8c17-7d3d48e8eac8', 5, 1, 190.00),
	('823862b0-9821-4058-b162-af3d3ea728ca', '5745e766-8ad9-4efa-8d18-02c7f5053eca', 2, 1, 850.00),
	('22b784be-83e2-47b2-a4b6-cf12ae6e828c', '5745e766-8ad9-4efa-8d18-02c7f5053eca', 4, 1, 400.00),
	('4a4ae9e7-dc0f-4274-8512-b2f92a1e6ad6', '5745e766-8ad9-4efa-8d18-02c7f5053eca', 3, 1, 120.00),
	('790af11d-9c34-45b9-ae93-6995305fb54e', 'd25ce266-2d68-4084-bc0b-3c614d9aab09', 2, 1, 850.00),
	('5ce63535-e70a-44ea-a3ab-6a3356b3ca4d', '3b30a92b-fbdb-4557-9c3a-9740cb1971e3', 2, 1, 850.00),
	('d3f4631b-07f0-4e2b-b9b4-b679c4f79a3b', '3a513707-c0bd-40ef-8434-44e400567853', 1, 1, 150.00),
	('f77456c0-5bc7-4ee6-a209-632119f8033a', 'd7570510-216b-4c84-bb90-d6d9380366c8', 5, 1, 95.00),
	('e369c924-ea83-4c08-b979-710f2594d68c', 'ffbefba6-5d75-4fd3-b36a-7cf3aba60e49', 2, 1, 850.00),
	('14a56e17-a19f-4e8b-bcc6-11342437336e', 'ffbefba6-5d75-4fd3-b36a-7cf3aba60e49', 4, 1, 200.00),
	('b653c3ca-7616-432a-b2bd-9780ee1495dc', '5730ffc8-c9ea-4204-b705-51fb8c0b220c', 4, 1, 200.00),
	('4ab41e9d-8bba-4031-8083-e10bffada1ee', '5730ffc8-c9ea-4204-b705-51fb8c0b220c', 2, 1, 850.00),
	('862d7da8-c42e-45e2-b8f7-8f46de6c8941', '5730ffc8-c9ea-4204-b705-51fb8c0b220c', 1, 1, 150.00),
	('c64620cb-2b82-4abf-b69a-29191b183590', '59250cf8-c318-462c-a736-5bd92fef3b00', 4, 1, 200.00),
	('a7459feb-db18-431b-b472-60b996ecbbc1', '59250cf8-c318-462c-a736-5bd92fef3b00', 3, 1, 120.00),
	('ce1fc6e7-57e4-4d80-80ed-f2ca96688823', '59250cf8-c318-462c-a736-5bd92fef3b00', 1, 1, 150.00),
	('1e80dd7f-386a-4d6a-8123-1a35af7690a0', '036db6cc-e767-4804-b320-a2edd68792a1', 4, 1, 200.00),
	('71476ece-aefe-4e0a-85b2-dac4dbb7a33c', '036db6cc-e767-4804-b320-a2edd68792a1', 3, 1, 120.00);


--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: buckets_analytics; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: buckets_vectors; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: vector_indexes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 83, true);


--
-- Name: ciudades_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."ciudades_id_seq"', 1, false);


--
-- Name: modelos_aeronave_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."modelos_aeronave_id_seq"', 1, false);


--
-- Name: paises_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."paises_id_seq"', 1, false);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."roles_id_seq"', 1, false);


--
-- Name: seq_numero_vuelo; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."seq_numero_vuelo"', 702, true);


--
-- Name: servicios_extra_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."servicios_extra_id_seq"', 5, true);


--
-- Name: tipos_suite_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."tipos_suite_id_seq"', 1, false);


--
-- PostgreSQL database dump complete
--

-- \unrestrict mXWhbpS0JPRrR0ZD0PJKELJqLr70eNYgcDFPllV9xyL4izI4B8gkd9pFnCvB2Zw

RESET ALL;
