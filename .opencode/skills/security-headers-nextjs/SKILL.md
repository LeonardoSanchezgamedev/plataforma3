---
name: security-headers-nextjs
description: Usa este skill cuando configures cabeceras de seguridad en Next.js. Define headers() en next.config.js con CSP, HSTS, X-Frame-Options y X-Content-Type-Options para proteger la aplicación PLATAFORMA3.
---

# Skill: Security Headers Next.js

## Configuración en next.config.js

module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://plausible.io https://cdn.jsdelivr.net",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https:",
              "connect-src 'self' https://*.supabase.co https://plausible.io",
              "frame-ancestors 'none'",
              "base-uri 'self'",
            ].join('; '),
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

## Explicación de Cabeceras

| Cabecera | Propósito | Valor recomendado |
|----------|-----------|-------------------|
| Content-Security-Policy | Previene XSS e inyección de código malicioso | Restringe scripts, estilos, fuentes e imágenes a orígenes confiables |
| Strict-Transport-Security | Fuerza HTTPS | max-age=63072000 (2 años), includeSubDomains, preload |
| X-Frame-Options | Previene clickjacking | DENY |
| X-Content-Type-Options | Previene MIME-sniffing | nosniff |
| Referrer-Policy | Controla información de referencia | strict-origin-when-cross-origin |
| Permissions-Policy | Restringe acceso a sensores/dispositivos | camera, microphone, geolocation deshabilitados |

## Reglas de Uso

1. Configura headers() en next.config.js, no en middleware.
2. CSP debe permitir los dominios de Supabase y Plausible.
3. HSTS solo en producción con HTTPS activo.
4. X-Frame-Options DENY para evitar embed en iframes externos.
5. Revisa la consola del navegador para ajustar CSP si se bloquean recursos legítimos.
