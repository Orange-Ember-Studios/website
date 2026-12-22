# Brief: Auditoría UI/UX + propuesta de rediseño — orangeember.com

Rol: UI/UX Designer (Orange Ember Studios). Orquestador: Ember. Fecha: 2026-12-17.
Tarea de ANÁLISIS: PROHIBIDO editar código del repo. Solo lectura + navegador + un documento de propuesta.

## Objetivo
Analizar TODO el sitio público de orangeember.com (UI/UX, usabilidad, navegabilidad, experiencia general) y producir una PROPUESTA DE REDISEÑO concreta y priorizada.

## Fuentes (ambas obligatorias)
1. Repo local: /home/seobryn/Projects/website (clon shallow de Orange-Ember-Studios/website, rama main). NO clonar de nuevo, NO hacer fetch/pull. Stack: Astro 5 + Tailwind v4 + Vue islands, i18n en/es/fr (src/i18n/translations), Cloudflare Workers. Páginas públicas: src/pages/[lang]/index.astro (landing con Hero, About, Services, Portfolio, Contact, Navbar/Footer en src/components/), src/pages/[lang]/blog/, src/pages/[lang]/privacy.astro, 404. Layout base: src/layouts/Layout.astro. Tokens/estilos: src/styles/.
2. Sitio en vivo: https://orangeember.com (redirige a /en/; probar /en/, /es/, /fr/ y el blog). Usar browser_exec con viewport real 390×844, 768×1024 y 1440×900 por página, con capturas guardadas en TU workspace (nunca dentro del repo).

## Método (checklist del estudio, aplicar completo)
Navegador real a los 3 viewports + lecturas de DOM/estilos calculados + código local para lo que requiere login (decir explícitamente qué se evaluó solo desde código — no inventar lo no visto). Capturas por página y viewport.

Checklist (regla + mecanismo):
1. Header: medir scrollWidth vs viewport en CADA breakpoint 768–1024. overflow-x:hidden en body enmascara el desborde, no lo arregla.
2. Cambio de idioma y accesos de cuenta alcanzables desde el menú móvil, no solo el header de escritorio.
3. Tap targets ≥44×44 y NINGUNA acción crítica solo en :hover/group-hover — no existe en táctil.
4. Suelo tipográfico 12px para texto funcional; contraste AA (4.5:1) en todo texto pequeño; texto sobre gradiente se mide en el extremo MÁS CLARO del gradiente.
5. Un solo <h1> por página; nombres de plan/ítem como h2.
6. i18n: probar cada locale publicado (en, es, fr); un traductor sin fallback devuelve la clave cruda en pantalla; buscar strings hardcodeadas (CTAs, labels, mensajes de error) y atributos React (className=) dentro de templates Astro — no aplican estilo, usar class=.
7. Números/precios: formato por locale con Intl.NumberFormat y moneda explícita; si el locale ya incluye un sufijo ("/month"), no añadir otro (doble barra).
8. Nada de scale-* en la card destacada dentro de móvil; badges de una línea.
9. El contenido debe scrollear en el documento (pull-to-refresh, restauración de scroll y back-nav dependen de ello); scroll interno solo en UI app-like.
10. prefers-reduced-motion: reduce desactiva animaciones infinitas; drawers/modales con focus trap y Escape; aria-label en iconos y FABs.
11. Sistema: tokens de color reales (una escala no alias del mismo hex), ≤4 escalas de radio, footer con legal + idioma en TODAS las páginas.
12. Autenticación: una sola voz de producto (nada de jerga temática que obligue a descifrar la UI), toggle de contraseña, errores inline por campo, autocomplete correcto.

Añade además, fuera del checklist: jerarquía de información de la landing (¿qué entiende un visitante nuevo en 5 s?), rutas de navegación entre páginas (blog ↔ landing ↔ CTA), calidad del copy visible, rendimiento percibido (peso de hero/imagenes), y consistencia del lenguaje visual con la identidad del estudio (tema oscuro, acento naranja).

## Priorización de la propuesta (formato del estudio)
- P0 = roturas y bloqueos (desborde, clave i18n en pantalla, contraste ilegal, duplicados/enlaces muertos): días.
- P1 = sistema visual y experiencia (tokens, hero, shell, navegación): semanas.
- P2 = pulido (tema claro si aplica, librería de componentes, ilustración real, fonts self-hosted): ~1 semana.
- Estimar esfuerzo por ítem; el rediseño parte de "base = columna móvil, desktop añade".

## Entregable
1. Un documento completo en: /home/seobryn/Projects/website/specs/redesign-ux-proposal-2026-12-17.md (crea el directorio specs/ si no existe; está git-ignored). Estructura mínima: resumen ejecutivo (máx 5 líneas), inventario de páginas evaluadas (con qué viewport y qué vía: navegador/código), hallazgos por severidad con evidencia (página + viewport + dato medido o captura), propuesta de rediseño por área (header/nav, hero, secciones landing, portfolio, blog, footer, i18n switch, sistema de tokens/estilo) con antes/después, y el plan P0/P1/P2 con esfuerzo.
2. Además, el resumen ejecutivo + top hallazgos + plan P0/P1/P2 REDEDACTADOS COMPLETOS en tu mensaje final (no solo "ver el archivo").

## Límites
- PROHIBIDO commitear, tocar código fuente, o crear worktrees. La única escritura permitida es el documento en specs/ y capturas en tu workspace.
- No iniciar dev servers del repo (evalúa el sitio en vivo + código).
- No inventar mediciones: cada hallazgo sale de una lectura real (DOM, captura o código con ruta de archivo y línea).
