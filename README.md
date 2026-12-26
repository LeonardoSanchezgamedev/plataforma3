# PLATAFORMA3

ONG de desarrollo cultural, deportivo, tecnológico, educacional y cívico.

## Stack Tecnológico

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Estilos**: Tailwind CSS + Framer Motion
- **Backend**: Supabase (Auth, Postgres, Storage, RLS)
- **Temas**: `next-themes` (oscuro original y azul marino + dorado)
- **Contenido enriquecido**: `react-markdown` + `remark-gfm` y modelos 3D con `@react-three/fiber`, `@react-three/drei` y `three`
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

Aplica las migraciones en Supabase. La forma más sencilla es pegar el contenido completo de **`supabase/APLICAR-TODO.sql`** en el SQL Editor y pulsar **Run** (incluye 001 + 002 + 003 + 998 y es idempotente). También puedes ejecutar archivo por archivo, en orden:

1. `supabase/migrations/001_initial_schema.sql` — tablas, columnas, RLS, triggers
2. `supabase/migrations/002_seed_areas.sql` — 4 áreas y 12 métricas iniciales
3. `supabase/migrations/003_contact_messages.sql` — mensajes del formulario de contacto
4. `supabase/migrations/998_visual_blocks_theme_banners.sql` — `profiles.theme_preference`, `content_items.blocks` (JSONB), `homepage_backgrounds`, `popup_banners`, `site_settings`, GRANTs para las tablas públicas y bucket público `media` de Storage (imágenes, GIF y modelos 3D)

> La migración **998** es imprescindible para el cambio de tema, los bloques visuales, los fondos animados de la home, los popups flotantes y la sección `/admin/apariencia`. Sin ella, la web sigue funcionando con los valores por defecto (modo solo lectura, sin fondos ni popups) y el CRM muestra un aviso recordando aplicarla. Ver `supabase/COMO-APLICAR-MIGRACIONES.md`.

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
- `/biblioteca/[slug]` - Artículo público con bloques visuales (texto Markdown, imagen con lightbox, GIF, vídeo, tarjeta de enlace y visor 3D)
- `/impacto` - Métricas de impacto
- `/sostenibilidad` - Sostenibilidad
- `/contacto` - Contacto
- `/privacidad` - Política de privacidad (RGPD)
- `/accesibilidad` - Declaración de accesibilidad (WCAG)

### Panel Admin (protegido)
- `/admin` - Dashboard
- `/admin/content` - CRUD contenido con constructor de bloques visuales (texto, imagen, GIF, vídeo, enlace, modelo 3D) o modo Markdown
- `/admin/events` - CRUD eventos
- `/admin/impact-metrics` - Métricas
- `/admin/donors` - Donantes
- `/admin/participants` - Participantes
- `/admin/users` - Gestión usuarios
- `/admin/apariencia` - Fondos de la home, popups flotantes y tema por defecto
- `/admin/ayuda` - Guía de uso del CRM

### Cuenta
- `/cuenta` - Perfil de usuario (incluye tema de la interfaz)
- `/login` - Inicio de sesión

## Funcionalidades visuales

- **Tema claro/oscuro de marca**: dos temas conmutable desde la barra de navegación (escritorio y móvil) y `/cuenta`: **Oscuro (original)** y **Azul marino y dorado** (`#000080` + `#FFD700`). Se guarda en `localStorage` (`p3.theme`) y, con sesión iniciada, en `profiles.theme_preference`. Si no hay preferencia local, se usa la del perfil; si tampoco existe, `site_settings.default_theme`. Los acentos por área (Drones cian, Ajedrez ámbar, Robótica verde, Cultura magenta) no cambian.
- **Bloques de contenido**: `content_items.blocks` (JSONB) guarda los bloques; `content` mantiene el Markdown legacy como respaldo. El render público (`components/content/block-renderer.tsx`) usa `react-markdown` + `remark-gfm` sin HTML crudo, lightbox accesible para imágenes, reproductores YouTube/Vimeo/HTML5 y visor 3D con carga diferida (`dynamic(..., { ssr: false })`) y alternativa descargable si no hay WebGL.
- **Fondo animado de la home**: `components/home/scroll-background.tsx` lee hasta 3 fondos activos (`homepage_backgrounds`), hace crossfade y zoom 1 → 1.25 ligados al scroll con `useScroll`/`useTransform` (sin re-renders), opacidad global 0.25 y respeta `prefers-reduced-motion`.
- **Popups flotantes**: `components/public/popup-banners.tsx` muestra hasta 2 popups activos (`popup_banners`) dentro de sus fechas, con posiciones configurables, cierre con X o Escape, foco atrapado y memoria en `localStorage` (`p3.popup.<id>`).
- **Apariencia en el CRM**: `/admin/apariencia` (pestañas Fondos de la home · Popups · Tema por defecto). Las Server Actions viven en `actions/appearance.ts`, verifican rol staff y revalidan `/` tras cada cambio.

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

## Prueba manual (smoke test)

Con la migración 998 aplicada y un usuario `admin`/`editor`:

1. **Tema**: pulsa el botón de tema (sol/luna/corona) en la barra de navegación → cambia entre oscuro y azul marino/dorado; recarga y comprueba que se mantiene. Entra en `/cuenta`, guarda el tema en el perfil, cierra sesión, vuelve a entrar y verifica que se aplica.
2. **Tema por defecto**: en `/admin/apariencia` → *Tema por defecto*, elige *Azul marino y dorado* y guarda. En una ventana privada (sin preferencia local ni sesión) la home debe cargar en azul marino/dorado. Vuelve a *Oscuro* y verifica. Con sesión, el tema del perfil tiene prioridad sobre el valor por defecto.
3. **Artículo con bloques y modelo 3D**: en `/admin/content`, crea un artículo en modo *Bloques visuales* con: un bloque de texto Markdown, una imagen (con alt), un GIF, un vídeo de YouTube (por URL), una tarjeta de enlace y un modelo 3D `.glb` (≤ 20 MB, con leyenda). Publícalo y ábrelo en `/biblioteca/[slug]`: comprueba Markdown, lightbox, GIF, vídeo, enlace en pestaña nueva y visor 3D (arrastra para girar; flechas del teclado). Si el navegador no tiene WebGL debe verse el aviso y «Descargar modelo».
4. **Fondos**: en `/admin/apariencia` → *Fondos de la home*, sube 3 fondos activos con su texto alternativo. Comprueba que la home los muestra al 25 % de opacidad, con crossfade y zoom al hacer scroll. Intenta activar un cuarto: debe bloquearlo con un aviso. Reordena con flechas o arrastrando y verifica el nuevo orden en la home.
5. **Popups**: en `/admin/apariencia` → *Popups*, sube 2 popups activos (uno con imagen y otro GIF, con enlace y distinta posición) y comprueba que la home muestra ambos apilados tras 1,5 s. Cierra uno con la X y el otro con Escape (debe verse el foco en el botón de cerrar y volver al cerrar). Recarga la home: no deben reaparecer. Prueba el cuarto intento de activar un tercer popup: debe bloquearlo.
6. **Accesibilidad y rendimiento**: activa «reducir movimiento» en el sistema → el fondo muestra solo la primera imagen fija y los popups aparecen sin animación; navega con Tab y comprueba el foco visible y la trampa de foco en los popups; comprueba que la consola no tiene errores CSP.