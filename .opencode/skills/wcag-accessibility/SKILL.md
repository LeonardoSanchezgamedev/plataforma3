---
name: wcag-accessibility
description: Usa este skill cuando implementes accesibilidad web en PLATAFORMA3: navegación por teclado, contraste AA, textos alternativos, atributos aria-*, foco visible y declaración de accesibilidad. Aplica WCAG 2.1 nivel AA.
---

# Skill: WCAG Accessibility

## Navegación por Teclado

Todos los elementos interactivos deben ser alcanzables y operables solo con teclado:

- Enlaces, botones, inputs y selects deben recibir el foco en orden lógico.
- Usa tabindex="0" solo en elementos que naturalmente no son focables pero necesitan interacción.
- Evita tabindex positivo (rompe el orden natural).
- Los menús desplegables y modales deben capturar el foco y permitir cerrar con Esc.

## Contraste AA

- Texto normal sobre fondo oscuro: mínimo 4.5:1.
- Texto grande (18px+ o 14px bold): mínimo 3:1.
- Componentes de UI y elementos gráficos: mínimo 3:1.
- Usa blanco (#ffffff) o gris claro sobre fondo negro/#0a0a0a.

## Textos Alternativos

Imagen con significado: alt descriptivo.
Imagen decorativa: alt="".
Icono con texto visible: aria-label="Cerrar menú".

## Atributos ARIA

- Estado de expansión: aria-expanded={isOpen} aria-controls="menu-list".
- Región principal: <main aria-label="Contenido principal">.
- Navegación: <nav aria-label="Navegación principal">.
- Alerta en vivo: <div aria-live="polite" aria-atomic="true">.
- Campo obligatorio: aria-required="true".
- Error de validación: aria-invalid={true} aria-describedby="email-error".

## Foco Visible

Siempre indica qué elemento tiene el foco:

:focus-visible {
  outline: 2px solid #22d3ee;
  outline-offset: 2px;
}

## Declaración de Accesibilidad

Incluye una página /accesibilidad con:
- Declara el nivel de conformidad (WCAG 2.1 AA).
- Describe las características de accesibilidad implementadas.
- Proporciona un medio de contacto para reportar barreras.
- Indica fecha de última revisión.

## Reglas de Uso

1. Todo elemento interactivo debe ser operable por teclado.
2. Contraste mínimo AA en todo texto y componente.
3. Todas las imágenes informativas tienen alt descriptivo.
4. Usa aria-* para estados, roles y relaciones cuando el HTML nativo no sea suficiente.
5. Foco visible siempre presente y con color de acento.
6. Página de declaración de accesibilidad publicada y enlazada desde el footer.
