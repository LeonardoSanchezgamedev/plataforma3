'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

export const THEME_STORAGE_KEY = 'p3.theme';
export const THEMES = ['dark', 'navy'] as const;
export type P3Theme = (typeof THEMES)[number];

export function isP3Theme(value: unknown): value is P3Theme {
  return value === 'dark' || value === 'navy';
}

export function ThemeProvider({
  children,
  defaultTheme = 'dark',
}: {
  children: React.ReactNode;
  defaultTheme?: P3Theme;
}) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme={defaultTheme}
      enableSystem={false}
      enableColorScheme={false}
      themes={[...THEMES]}
      storageKey={THEME_STORAGE_KEY}
      disableTransitionOnChange={false}
    >
      {children}
    </NextThemesProvider>
  );
}
