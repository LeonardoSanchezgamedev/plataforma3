# Cómo aplicar las migraciones en Supabase

## Requisito previo
Tener un proyecto creado en <https://supabase.com/dashboard>.

## Opción A — Manual (recomendada la primera vez)

1. Entra a tu proyecto en Supabase.
2. Menú izquierdo → **SQL Editor** → **New query**.
3. Abre `supabase/migrations/001_initial_schema.sql` en VS Code.
4. Selecciona **todo** el contenido (`Ctrl+A`) y cópialo (`Ctrl+C`).
5. Pégalo en el SQL Editor (`Ctrl+V`) y pulsa **Run** (`Ctrl+Enter`).
6. Debe decir **Success. No rows returned**.
7. Repite el proceso con `002_seed_areas.sql` y `003_contact_messages.sql`.

> ⚠️ Nunca pegues la **ruta** del archivo. El editor ejecuta texto SQL, no rutas.
> Si pegas `supabase/migrations/001_initial_schema.sql` obtendrás:
> `ERROR: 42601: syntax error at or near "supabase"`.

## Opción B — CLI (repetible / CI)

```bash
npm i -g supabase
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase db push
```

El `project-ref` es el subdominio de tu URL: `https://TU_PROJECT_REF.supabase.co`.

## Verificar que quedó bien

```sql
select name, slug, color_accent from public.areas order by name;
select count(*) as metricas from public.impact_metrics;
select tablename, rowsecurity from pg_tables
  where schemaname = 'public' order by tablename;
```

Deben salir 4 áreas, 12 métricas y las 7 tablas con `rowsecurity = true`.

## Crear el primer administrador

1. Regístrate en la web (`/login` → crear cuenta). El trigger `on_auth_user_created`
   ya habrá creado tu fila en `profiles` con rol `usuario`.
2. En el SQL Editor, promuévete a admin:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');

select id, full_name, role from public.profiles;
```

3. Cierra sesión y vuelve a entrar: el panel `/admin` ya te dejará gestionar todo.

## Obtener las claves para Vercel

Dashboard → **Project Settings** → **API**:

| Variable en Vercel | Dónde está |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (`https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `anon` / `public` key |
| `SUPABASE_SECRET_KEY` | `service_role` key (**nunca** exponerla en el cliente) |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Dominio de tu web, ej. `plataforma3-theta.vercel.app` |

Después de añadirlas en Vercel → **Deployments** → **Redeploy**.
