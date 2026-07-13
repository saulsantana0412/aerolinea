# Aureum Sky: Sistema de Diseño (Design System)

## 1. Jerarquía Tipográfica
- **Display (`text-display`):** Solo para hero sections.
- **H1/H2 (`text-h1`, `text-h2`):** Títulos de página y secciones.
- **Body (`text-body`):** Párrafos largos.
- **UI Label (`text-ui`):** Botones, navegación, etiquetas de campos. (Siempre uppercase).

## 2. Sistema de Inputs (Formularios)
- **Label:** `font-bold text-ui text-brand-dark mb-sm`.
- **Input Base:** `border border-brand-border bg-transparent p-md text-body outline-none focus:border-brand-gold`.
- **Validación:** El texto de error debe ser `text-small text-brand-error mt-xs`.

## 3. Elevación (Sombras)
- **No usar sombras arbitrarias.**
- `shadow-soft`: Para cards simples.
- `shadow-elevated`: Para modales, dropdowns o tarjetas activas.

## 4. Layout & Espaciado
- **Contenedores de página:** Deben usar `px-md` en móvil y `px-xl` en desktop.
- **Separación de secciones:** Siempre `py-2xl` entre bloques principales.
- **Botones:** 
  - Primario: `bg-brand-dark text-white px-lg py-md`.
  - Secundario: `border border-brand-dark text-brand-dark px-lg py-md`.

## 5. Estados
- **Disabled:** Opacidad 50% y cursor `not-allowed`.
- **Hover:** Transición `transition-all duration-300` obligatoria.