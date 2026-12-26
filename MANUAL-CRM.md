# Manual del CRM de PLATAFORMA3

> Todo lo que puedes cambiar en la web **sin tocar una sola línea de código**.

---

## 1. Qué es el CRM

El CRM (panel interno) es la parte privada de la web. Desde ahí se gestiona:

| Sección | Qué controla | Dónde se ve en la web |
|---|---|---|
| **Actividad** | Áreas y disciplinas (nombre, slug, color, descripción) | `/actividad` (como pestañas) |
| **Contenido** | Artículos de la biblioteca con bloques visuales (texto, imagen, GIF, vídeo, enlace, modelo 3D) o Markdown (borrador o publicado) | `/biblioteca` y `/biblioteca/[slug]` |
| **Eventos** | Eventos con fecha, lugar y área | CRM (y futuras agendas) |
| **Métricas** | Cifras de impacto por área | `/impacto` |
| **Donantes** | Registro privado de donaciones | Sólo CRM |
| **Participantes** | Inscripciones y asistencia a eventos | Sólo CRM |
| **Mensajes** | Mensajes del formulario de contacto | Sólo CRM |
| **Usuarios** | Roles (`admin`, `editor`, `usuario`) | Control de acceso al CRM |
| **Apariencia** | Fondos animados de la home, popups flotantes y tema por defecto | `/` y todas las páginas |

---

## 2. Cómo acceder

1. Abre `https://TU-DOMINIO/login`.
2. Introduce tu correo y contraseña.
3. Si tu cuenta es `admin` o `editor`, entras directo al CRM (`/admin`).
4. Si no tienes cuenta: `https://TU-DOMINIO/registro`.
5. También puedes escribir `https://TU-DOMINIO/admin` directamente.

> Si intentas entrar sin sesión, te redirige a `/login?next=/admin`.
> Si tu cuenta no es de equipo, te redirige a `/cuenta?error=sin-permiso`.

### Roles

| Rol | Puede |
|---|---|
| `admin` | Todo: contenido, áreas, eventos, métricas, donantes, usuarios y borrar áreas |
| `editor` | Contenido, áreas, eventos, métricas, mensajes y participantes. **No** gestiona usuarios ni donantes |
| `usuario` | Sólo su propia cuenta (`/cuenta`) |

---

## 3. Crear el primer administrador (una sola vez)

1. Regístrate en `/registro`.
2. En Supabase → **SQL Editor**:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');
```

3. Cierra sesión y vuelve a entrar. Ya verás el CRM.

A partir de aquí, los demás roles se asignan desde **Usuarios** en el CRM.

---

## 4. Uso sección por sección

### 4.1 Actividad y áreas

Aquí viven las pestañas de `/actividad` (Drones, Ajedrez, Robótica) y la sección `/cultura`.

**Crear una disciplina nueva (ej. "Ciencias"):**

1. Ve a **Actividad** en el CRM.
2. Escribe el nombre. El **slug** se genera solo si lo dejas vacío (o escríbelo: `ciencias`).
3. Elige color y descripción.
4. **Crear área**.

La nueva disciplina aparece automáticamente como pestaña en `/actividad` y podrás asignarle contenido y eventos. **No hay que tocar código ni volver a desplegar.**

> `Cultura` es especial: el área con slug `cultura` se muestra en `/cultura`, separada de la sección Actividad.

**Editar / eliminar:** botón *Editar* en cada fila. Eliminar un área deja su contenido como "sin área" (no se borra el contenido).

### 4.2 Contenido

1. Rellena título (el slug es opcional), área y estado.
2. Elige el **modo de edición**:
   - **Bloques visuales** (recomendado): añade bloques de **Texto** (Markdown con vista previa), **Imagen**, **GIF**, **Vídeo** (YouTube, Vimeo o MP4 directo por URL; los vídeos no se suben), **Enlace** (tarjeta con título, descripción y miniatura) o **Modelo 3D** (.glb/.gltf). Puedes reordenarlos con las flechas o arrastrando y eliminarlos con la papelera.
   - **Texto plano (Markdown)**: el cuerpo clásico en `content_items.content`. Si un artículo no tiene bloques, la web muestra este Markdown.
3. Subidas al bucket público `media` de Supabase Storage: imágenes y GIF hasta **5 MB**; modelos 3D hasta **20 MB**. Las imágenes y los GIF necesitan texto alternativo (accesibilidad). Los modelos admiten leyenda y póster de carga; si el navegador no tiene WebGL se ofrece un botón para descargar el modelo.
4. Estado **Borrador** → no se publica.
5. Estado **Publicado** → aparece en `/biblioteca` y en su página `/biblioteca/[slug]`.
6. Desde la tabla puedes alternar **Publicar / Despublicar** sin borrar nada.

> Los artículos con bloques guardan además un Markdown derivado en `content` (para extractos y buscadores). El modo antiguo de texto plano sigue funcionando igual.

### 4.3 Eventos

Crea eventos con fecha, hora, lugar y área. Aparecen en el CRM y sirven para las inscripciones de participantes.

### 4.4 Métricas

- Cada fila es una métrica de un área (ej. "Participantes activos" en Drones).
- En `/impacto` se **suman** todas las áreas para mostrar el total y un desglose por área.
- Puedes crear métricas nuevas (ej. "Voluntarios activos") y se sumarán automáticamente.

### 4.5 Donantes

- Registro **privado**: nunca se muestra en la web pública.
- Sólo `admin` puede verlos, crearlos o borrarlos.

### 4.6 Participantes

- Lista de inscripciones a eventos.
- Botón para marcar **Asistió** / **Inscrito**.

### 4.7 Mensajes

- Mensajes enviados desde `/contacto`.
- Puedes responder por correo (enlace `mailto`) o eliminarlos.

> Requiere haber ejecutado `003_contact_messages.sql`.

### 4.8 Usuarios

- Cambia el rol de cualquier persona con un desplegable.
- No puedes quitarte a ti mismo el rol de administrador (protección contra bloqueos).
- Para ver los correos, configura `SUPABASE_SECRET_KEY` en Vercel. Sin ella, el CRM funciona igual pero sólo muestra nombres y roles.

### 4.9 Apariencia

Tres pestañas para cambiar el aspecto de la web sin tocar código:

- **Fondos de la home**: sube imágenes (JPG, PNG, WebP, AVIF; máx. 5 MB) con su texto alternativo. La home muestra hasta **3 fondos activos** en el orden de la lista (reordena con las flechas o arrastrando, activa/desactiva con el botón). No se puede activar un cuarto fondo: desactívalo o desactiva otro antes. Al hacer scroll las imágenes se funden y hacen un zoom suave; con «reducir movimiento» se muestra la primera imagen fija al 25 % de opacidad.
- **Popups**: crea avisos flotantes con imagen o GIF (máx. 5 MB), título accesible, enlace opcional (se abre en pestaña nueva), posición (abajo derecha/izquierda/centro, o centro), proporción (vertical 4:5 por defecto, cuadrada o vídeo), fechas de inicio/fin y estado activo. La web muestra como máximo los **2 popups activos más recientes** dentro de sus fechas. Aparecen a los 1,5 s (inmediato con movimiento reducido), se cierran con la X o con **Escape** (con foco atrapado mientras están abiertos) y quedan recordados en el navegador (`localStorage: p3.popup.<id>`) para no volver a mostrarse.
- **Tema por defecto**: elige entre **Oscuro (original)** y **Azul marino y dorado** (`site_settings.default_theme`). Se aplica a quien no tenga preferencia guardada. Cada persona puede cambiarlo con el botón de tema de la barra de navegación (sol/luna/corona) o desde **Mi cuenta** → *Tema de la interfaz*; la preferencia se guarda en `profiles.theme_preference` y prevalece sobre el tema por defecto.

> Requiere la migración `998_visual_blocks_theme_banners.sql` (incluida en `supabase/APLICAR-TODO.sql`), que crea las tablas `homepage_backgrounds`, `popup_banners`, `site_settings` y el bucket `media`.

---

## 5. Qué se puede cambiar sin código y qué no

### ✅ Sin tocar código (desde el CRM o Supabase)

- Áreas y disciplinas (nombre, color, descripción, slug)
- Artículos de la biblioteca
- Eventos
- Métricas de impacto
- Donantes y participantes
- Mensajes de contacto
- Roles de usuario
- Fondos animados de la home, popups flotantes y tema por defecto (sección **Apariencia**)
- Tema preferido de cada usuario (barra de navegación, **Mi cuenta** o `profiles.theme_preference`)
- Artículos de la biblioteca con bloques visuales (texto, imagen, GIF, vídeo, enlace, modelo 3D)
- Contenido de cualquier texto almacenado en la base de datos

### ⚠️ Requiere código (archivos del proyecto)

Estos textos están escritos directamente en el código y no salen de la base de datos:

| Texto | Archivo |
|---|---|
| Titular del hero y textos de la home | `components/home/home-content.tsx` |
| Descripciones por defecto de cada disciplina y sus programas | `lib/areas.ts` |
| Textos de "Sobre PLATAFORMA3" | `app/plataforma3/page.tsx` |
| Privacidad y accesibilidad | `app/privacidad/page.tsx`, `app/accesibilidad/page.tsx` |
| Sostenibilidad | `app/sostenibilidad/page.tsx` |
| Datos de contacto (correo, teléfono, dirección) | `app/contacto/page.tsx` |
| Menú de navegación | `components/navigation/navbar.tsx` |
| Pie de página | `components/navigation/footer.tsx` |

> Si quieres editar estos textos con frecuencia, pide que se migren a la base de datos: es un cambio pequeño y quedarían editables desde el CRM.

---

## 6. Variables de entorno (Vercel)

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Conexión con la base de datos |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública (anon) |
| `SUPABASE_SECRET_KEY` | Ver correos y gestionar usuarios (sólo servidor) |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Analítica |
| `NEXT_PUBLIC_SITE_URL` | URL canónica para SEO y sitemap |

Tras añadirlas: **Deployments → Redeploy**.

Si faltan las dos primeras, la web pública sigue funcionando con contenido de respaldo y el CRM muestra un aviso amarillo.

---

## 7. Problemas frecuentes

| Mensaje | Causa | Solución |
|---|---|---|
| «No tienes permisos para esta acción» | Tu perfil no es admin/editor | Pide el cambio de rol a un admin |
| «La base de datos no está configurada» | Faltan variables en Vercel | Añádelas y redeploy |
| No veo correos en Usuarios | Falta `SUPABASE_SECRET_KEY` | Añádela (opcional) |
| Los mensajes no aparecen | Falta la migración 003 | Ejecútala en Supabase |
| «Falta aplicar la migración 998…» o error de tabla/bucket al guardar bloques, fondos, popups o tema | Falta la migración 998 | Ejecuta `supabase/APLICAR-TODO.sql` completo en el SQL Editor |
| La subida de imagen/GIF/modelo falla con permisos | Bucket `media` o políticas sin crear | Ejecuta la migración 998 y comprueba que tu rol es admin/editor |
| `syntax error at or near "supabase"` | Pegaste una ruta de archivo en el SQL Editor | Pega el **contenido** del `.sql` |
| `infinite recursion detected in policy` | Política RLS antigua | Ejecuta `supabase/APLICAR-TODO.sql` completo |
| Nadie puede ser admin | Falta el trigger de perfiles | Vuelve a ejecutar `001_initial_schema.sql` |

---

## 8. Seguridad

- El CRM está protegido en **tres capas**: middleware, layout del servidor y RLS en la base de datos.
- Las Server Actions verifican el rol antes de escribir.
- El cliente con `service_role` sólo se usa en el servidor y nunca se expone al navegador.
- `donors` y `contact_messages` sólo son legibles por el equipo.
- Un usuario puede editar su perfil pero **no** puede ascenderse a `admin`.
