# Cómo aplicar las migraciones en Supabase

## Requisito previo
Tener un proyecto creado en <https://supabase.com/dashboard>.

---

## Opción A — Manual en 1 paso (recomendada)

He creado un archivo único con las cuatro migraciones ya unidas:
**`supabase/APLICAR-TODO.sql`** (001 + 002 + 003 + 998)

1. Abre `supabase/APLICAR-TODO.sql` en VS Code.
2. Pulsa `Ctrl+A` y luego `Ctrl+C` (copiar **todo el contenido**).
3. Entra a tu proyecto en Supabase → menú izquierdo → **SQL Editor** → **New query**.
4. Pega con `Ctrl+V` y pulsa **Run** (`Ctrl+Enter`).
5. Debe responder **Success. No rows returned**.

> ⚠️ Lo que se pega es el **texto** del archivo, nunca la **ruta**.
> Si pegas `supabase/APLICAR-TODO.sql` verás
> `ERROR: 42601: syntax error at or near "supabase"`. Eso significa que has
> pegado el nombre del archivo en lugar de su contenido.

El archivo es idempotente: puedes ejecutarlo las veces que quieras.

### ¿Prefieres ir archivo por archivo?

En este orden, repitiendo el proceso de copiar/pegar:

1. `supabase/migrations/001_initial_schema.sql` — tablas, columnas, RLS, triggers
2. `supabase/migrations/002_seed_areas.sql` — 4 áreas y 12 métricas iniciales
3. `supabase/migrations/003_contact_messages.sql` — mensajes del formulario de contacto
4. `supabase/migrations/998_visual_blocks_theme_banners.sql` — columnas `profiles.theme_preference` y `content_items.blocks` (JSONB), tablas `homepage_backgrounds`, `popup_banners` y `site_settings` (con fila id = 1), GRANTs para todas las tablas públicas y bucket público `media` de Storage (imágenes, GIF, vídeo, audio y modelos 3D; máx. 30 MB) con sus políticas

---

## Opción B — CLI (repetible / CI)

```bash
npm i -g supabase
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase db push
```

El `project-ref` es el subdominio de tu URL: `https://TU_PROJECT_REF.supabase.co`.

---

## Errores que esto arregla

| Error que ves | Significado | Solución |
|---|---|---|
| `infinite recursion detected in policy for relation "profiles"` | Una política RLS antigua se consulta a sí misma. **Toda** la API devuelve error 500 y la web se queda sin datos. | Ejecutar `APLICAR-TODO.sql` (el bloque 4.0 borra las políticas antiguas) |
| `relation "public.contact_messages" does not exist` | Falta la migración 003 | Ejecutar el archivo completo o sólo `003` |
| `Could not find the table 'public.homepage_backgrounds'` / `popup_banners` / `site_settings` (404 `PGRST205`) | Falta la migración 998 | Ejecutar `APLICAR-TODO.sql` o sólo `998` |
| `Could not find the 'blocks' column of 'content_items'` / `'theme_preference' column of 'profiles'` | Falta la migración 998 | Ejecutar `APLICAR-TODO.sql` o sólo `998` |
| `Bucket not found` al subir archivos | Falta el bucket `media` | Ejecutar la migración 998 |
| `42501 permission denied for table areas` (o `impact_metrics`) | Faltan GRANTs a `anon`/`authenticated` | Ejecutar `APLICAR-TODO.sql` o `998` (bloque 5) |
| `column areas.color_accent does not exist` | Tabla creada con un diseño anterior | El bloque 1.1 añade las columnas que falten |
| `column popup_banners.aspect_ratio does not exist` | La tabla se creó con una versión anterior/parcial | Ejecutar `APLICAR-TODO.sql` o `998` (bloque 2.1 añade las columnas que falten) |
| `Could not find the table 'public.site_settings'` | Falta la 998 (o se aplicó a medias) | Ejecutar `APLICAR-TODO.sql` o `998` completo |
| `permission denied for table content_items/areas/...` al leer la web pública | Faltan GRANTs para `anon` | Ejecutar `APLICAR-TODO.sql` o `998` (bloque 5) |
| `syntax error at or near "supabase"` | Pegaste la ruta del archivo | Pega el **contenido** |

> **¿La base de datos quedó a medias?** La migración 998 está preparada para
> repararla sin borrar datos: añade las columnas que falten a
> `homepage_backgrounds` y `popup_banners` (incluida `aspect_ratio` y
> `updated_at`), crea `site_settings` si no existe, restaura los GRANT de
> `anon`/`authenticated`/`service_role`, normaliza valores inválidos y crea el
> bucket `media`. Basta con pegar `APLICAR-TODO.sql` completo y pulsar **Run**.

---

## Verificar que quedó bien

En el SQL Editor:

```sql
select name, slug, color_accent from public.areas order by name;
select count(*) as metricas from public.impact_metrics;
select tablename, rowsecurity from pg_tables
  where schemaname = 'public' order by tablename;
select * from public.site_settings;            -- 1 fila: id = 1, default_theme = 'dark'
select column_name from information_schema.columns
  where table_schema = 'public' and table_name = 'content_items' and column_name = 'blocks';
select column_name from information_schema.columns
  where table_schema = 'public' and table_name = 'profiles' and column_name = 'theme_preference';
select id, public, file_size_limit from storage.buckets where id = 'media';
```

Deben salir 4 áreas, 12 métricas, todas las tablas públicas con `rowsecurity = true`, las 3 tablas nuevas (`homepage_backgrounds`, `popup_banners`, `site_settings`), las columnas `blocks` y `theme_preference`, y el bucket `media` público con límite de 30 MB.

Prueba rápida desde fuera (debe devolver `200` y una lista de áreas):

```
https://TU_PROJECT_REF.supabase.co/rest/v1/areas?select=slug&limit=5&apikey=TU_ANON_KEY
```

Si en lugar de datos ves `infinite recursion`, vuelve a ejecutar `APLICAR-TODO.sql`.

---

## Crear el primer administrador

1. Regístrate en la web (`/registro`). El trigger `on_auth_user_created` crea tu
   fila en `profiles` con rol `usuario`.
2. En el SQL Editor, promuévete a admin:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');

select id, full_name, role from public.profiles;
```

3. Cierra sesión y vuelve a entrar: `/admin` ya te deja gestionar todo.

> Si el `update` afecta a 0 filas, es que aún no te has registrado o el trigger
> no existe: vuelve a ejecutar `001_initial_schema.sql`.

---

## Obtener las claves para Vercel

Dashboard → **Project Settings** → **API**:

| Variable en Vercel | Dónde está |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (`https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `anon` / `public` key |
| `SUPABASE_SECRET_KEY` | `service_role` key (**nunca** exponerla en el cliente) |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Dominio de tu web, ej. `plataforma3-theta.vercel.app` |
| `NEXT_PUBLIC_SITE_URL` | URL pública para SEO (`https://plataforma3-theta.vercel.app`) |

Después de añadirlas en Vercel → **Deployments** → **Redeploy**.

Las dos primeras ya están configuradas en el proyecto actual: la web pública
funciona y `/admin` redirige a `/login` correctamente.
