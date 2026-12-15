# PLATAFORMA3

ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico.

## Stack Tecnológico

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Estilos**: Tailwind CSS + Framer Motion
- **Backend**: Supabase (Auth, Postgres, Storage, RLS)
- **Analítica**: Plausible
- **Despliegue**: Vercel

## Variables de Entorno

Copia `.env.example` a `.env.local` y completa los valores:

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu-anon-key
SUPABASE_SECRET_KEY=tu-service-role-key
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=plataforma3.org
```

## Base de Datos

Aplica las migraciones en Supabase:

```sql
-- Ejecutar en el SQL Editor de Supabase
\i supabase/migrations/001_initial_schema.sql
\i supabase/migrations/002_seed_areas.sql
```

## Estructura del Proyecto

- `app/` - Next.js App Router (públicas y admin)
- `components/` - Componentes de UI
- `actions/` - Server Actions
- `lib/` - Librerías (Supabase, brand config, Plausible)
- `supabase/migrations/` - Migraciones SQL con RLS
- `types/` - Tipos de TypeScript para Supabase

## Rutas

### Público
- `/` - Inicio
- `/plataforma3` - Misión y visión
- `/areas` - Listado de áreas
- `/areas/[slug]` - Página de área específica
- `/biblioteca` - Biblioteca de recursos
- `/impacto` - Métricas de impacto
- `/sostenibilidad` - Sostenibilidad
- `/contacto` - Contacto
- `/privacidad` - Política de privacidad (RGPD)
- `/accesibilidad` - Declaración de accesibilidad (WCAG)

### Panel Admin (protegido)
- `/admin` - Dashboard
- `/admin/content` - CRUD contenido
- `/admin/events` - CRUD eventos
- `/admin/impact-metrics` - Métricas
- `/admin/donors` - Donantes
- `/admin/participants` - Participantes
- `/admin/users` - Gestión usuarios

### Cuenta
- `/cuenta` - Perfil de usuario
- `/login` - Inicio de sesión

## Desarrollo

```bash
npm install
npm run dev
```

## Producción

```bash
npm run build
npm start
```

Despliegue recomendado en [Vercel](https://vercel.com).