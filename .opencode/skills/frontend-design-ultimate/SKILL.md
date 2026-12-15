---
name: frontend-design-ultimate
description: Usa este skill cuando necesites implementar la estética visual de PLATAFORMA3: diseño "brutalmente minimalista", tipografía masiva, paleta oscura con acentos vibrantes por área (Drones cian, Ajedrez ámbar, Robótica verde neón, Cultura magenta), animaciones con Framer Motion (staggered reveals, scroll-triggered fade-in, parallax sutil en hero), componentes con bordes redondeados, sombras suaves y glassmorphism en la barra de navegación.
---

# Skill: Frontend Design Ultimate

## Estética: Brutalamente Minimalista

PLATAFORMA3 requiere un look moderno enfocado en tecnología global. Los principios son:

- Espacios amplios (generoso uso de white/black space).
- Tipografía masiva en titulares (h1, sección hero).
- Bordes nítidos (rounded-md o none en contenedores principales).
- Fondo oscuro: negro puro o gris muy oscuro (#0a0a0a / #0f0f0f).
- Texto blanco/gris claro para contraste máximo.
- Acentos vibrantes por área de actividad.

## Paleta de Colores por Área

| Área | Color de acento | Uso |
|------|----------------|-----|
| Drones | Cian (#22d3ee) | Botones, bordes, badges del área Drones |
| Ajedrez | Ámbar (#f59e0b) | Botones, bordes, badges del área Ajedrez |
| Robótica | Verde neón (#22c55e) | Botones, bordes, badges del área Robótica |
| Cultura | Magenta (#e879f9) | Botones, bordes, badges del área Cultura |

Colores base:
- Fondo: #0a0a0a (casi negro)
- Superficie: #111111 / #171717
- Texto primario: #ffffff
- Texto secundario: #a1a1aa
- Bordes: #272727

## Tipografía

- Títulos: Space Grotesk (sans-serif, moderna, geométrica).
- Cuerpo: Inter (sans-serif, altamente legible).
- Jerarquía: h1 masivo en hero, h2 secciones, h3 tarjetas, cuerpo estándar.

## Animaciones con Framer Motion

### 1. Hero — Staggered Reveal
Los elementos del hero aparecen uno tras otro con ligero desfase:

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

### 2. Scroll-triggered Fade-in + Slide-up
Elementos que se revelan al hacer scroll:

<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-100px" }}
  transition={{ duration: 0.7, ease: "easeOut" }}
>
  {/* contenido */}
</motion.div>

### 3. Hover — Escala y Transiciones Suaves
Tarjetas e elementos interactivos:

<motion.div
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring", stiffness: 300, damping: 30 }}
>
  {/* tarjeta */}
</motion.div>

### 4. Parallax Sutil en Hero
Capa de fondo que se mueve a menor velocidad que el scroll:

<motion.div
  style={{
    y: [useScroll().scrollY.progress(-100, 100)],
  }}
>
  {/* elemento de fondo */}
</motion.div>

## Componentes

### Tarjeta de Área (Card)
Bordes redondeados, sombra suave, color de acento en borde izquierdo o hover:

export function AreaCard({ area, accentColor }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, boxShadow: `0 0 20px ${accentColor}40` }}
      className="rounded-xl border border-white/10 bg-[#111] p-6 hover:border-white/30 transition-colors"
    >
      <h3 className="text-2xl font-bold text-white">{area.name}</h3>
      <p className="text-gray-400 mt-2">{area.description}</p>
    </motion.div>
  );
}

### Barra de Navegación — Glassmorphism Sutil
Fondo semitransparente con blur y borde fino:

<nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-md">
  {/* enlaces */}
</nav>

## Reglas de Uso

1. Nunca uses colores de acento fuera de su área definida.
2. Todo texto debe tener contraste mínimo AA (4.5:1) sobre fondos oscuros.
3. Usa Framer Motion para toda animación; evita CSS animations nativas salvo transiciones simples.
4. Hero siempre con staggered reveal y parallax sutil.
5. Navegación siempre con glassmorphism.
