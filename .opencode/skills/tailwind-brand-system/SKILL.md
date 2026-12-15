---
name: tailwind-brand-system
description: Usa este skill cuando configures Tailwind CSS para PLATAFORMA3. Define variables CSS centralizadas en brand.config.ts, colores de acento por área, tipografía (Inter, Space Grotesk) y utilidades de marca reutilizables.
---

# Skill: Tailwind Brand System

## brand.config.ts

Crea lib/brand.config.ts con las variables centrales de marca:

export const brand = {
  colors: {
    background: '#0a0a0a',
    surface: '#111111',
    surfaceHover: '#171717',
    border: '#272727',
    textPrimary: '#ffffff',
    textSecondary: '#a1a1aa',
    textMuted: '#71717a',
    accentDrones: '#22d3ee',
    accentChess: '#f59e0b',
    accentRobotics: '#22c55e',
    accentCulture: '#e879f9',
  },
  typography: {
    heading: 'var(--font-space-grotesk)',
    body: 'var(--font-inter)',
  },
  radius: {
    card: '0.75rem',
    button: '0.5rem',
  },
  shadows: {
    card: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    glowDrones: '0 0 20px rgba(34, 211, 238, 0.25)',
    glowChess: '0 0 20px rgba(245, 158, 11, 0.25)',
    glowRobotics: '0 0 20px rgba(34, 197, 94, 0.25)',
    glowCulture: '0 0 20px rgba(232, 121, 249, 0.25)',
  },
};

export const areaAccentColors = {
  drones: '#22d3ee',
  chess: '#f59e0b',
  robotics: '#22c55e',
  culture: '#e879f9',
};

## tailwind.config.js

module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0a',
        surface: '#111111',
        border: '#272727',
        text: {
          primary: '#ffffff',
          secondary: '#a1a1aa',
          muted: '#71717a',
        },
        accent: {
          drones: '#22d3ee',
          chess: '#f59e0b',
          robotics: '#22c55e',
          culture: '#e879f9',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        heading: ['var(--font-space-grotesk)', 'sans-serif'],
      },
      borderRadius: {
        card: '0.75rem',
      },
    },
  },
  plugins: [],
};

## Variables CSS en app/layout.tsx o globals.css

:root {
  --font-inter: 'Inter', sans-serif;
  --font-space-grotesk: 'Space Grotesk', sans-serif;
}

## Utilidades de Marca

Badge por área: <span className="px-2 py-1 rounded text-xs font-bold text-white">{accentColor}</span>
Botón principal: <button className="bg-accent-drones text-black font-heading px-6 py-3 rounded-md hover:opacity-90">CTA</button>
Tarjeta de área: <article className="rounded-card border border-white/10 bg-surface p-6 transition-all hover:bg-surfaceHover">

## Reglas de Uso

1. Todas las variables de color y tipografía viven en brand.config.ts.
2. Colores de acento estrictos por área: drones=cian, ajedrez=ámbar, robótica=verde neón, cultura=magenta.
3. darkMode por clase; el sitio es principalmente oscuro.
4. Usa font-heading para titulares y font-sans para el cuerpo.
5. No hardcodees colores fuera del sistema de marca.
