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
} as const;

export type AreaKey = 'drones' | 'chess' | 'robotics' | 'culture';

export const areaAccentColors: Record<AreaKey, string> = {
  drones: brand.colors.accentDrones,
  chess: brand.colors.accentChess,
  robotics: brand.colors.accentRobotics,
  culture: brand.colors.accentCulture,
};

export const areaAccentShadows: Record<AreaKey, string> = {
  drones: '0 0 20px rgba(34, 211, 238, 0.25)',
  chess: '0 0 20px rgba(245, 158, 11, 0.25)',
  robotics: '0 0 20px rgba(34, 197, 94, 0.25)',
  culture: '0 0 20px rgba(232, 121, 249, 0.25)',
};
