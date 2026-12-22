# Auditoría UI/UX + propuesta de rediseño — orangeember.com

- **Rol:** UI/UX Designer (Orange Ember Studios) · Orquestador: Ember
- **Fecha:** 2026-12-17
- **Alcance:** sitio público completo (landing en/es/fr, blog, post, privacy, 404, login admin) en 390×844, 768×1024 y 1440×900, más tamaños puntuales (320×568, 375×667, 667×375, 820×1180, 900×900, 1024×768).
- **Fuentes:** sitio en vivo (navegador real + DOM/estilos calculados) y repo local `/home/seobryn/Projects/website` @ `98f8439` (rama main). No se editó código ni se commiteó nada; la única escritura fue este documento.
- **Nota de entorno:** el prefijo `🐴` que aparece en `document.title` en las capturas es un artefacto del navegador de automatización (también aparece en example.com), **no** del sitio. No se reporta como hallazgo.

---

## 1. Resumen ejecutivo

El sitio tiene una identidad visual fuerte (oscuro + naranja, hero claro, un solo `<h1>` por página) pero no está terminado como producto: el blog en español y francés aparece **vacío** aunque existen posts traducidos, el **portafolio se vacía en la segunda visita** por un bug de caché, el **header se desborda entre 768 y ~1000 px** dejando el selector de idioma y el acceso a cuenta fuera de pantalla, el **menú móvil no se puede scrollear ni cerrar con Escape** y el **contraste de la CTA principal y de los textos pequeños del footer/blog incumple AA**. La capa de i18n es frágil (footer siempre en `/en/`, `<title>` de cada página sobrescrito por el genérico, 404 sin idioma) y el sistema visual convive con dos paletas y 5+ escalas de radio. Con 4–5 días de P0 se eliminan los bloqueos; 3–4 semanas de P1 dejan el shell, el hero, el blog y los formularios a nivel de estudio; ~1 semana de P2 consolida tokens, fuentes e imágenes.

---

## 2. Método y cobertura

### 2.1 Páginas evaluadas

| Página | URL | Viewports | Vía |
|---|---|---|---|
| Landing | `/en/`, `/es/`, `/fr/` | 390×844, 768×1024, 1440×900 | Navegador real + código |
| Blog index | `/en/blog`, `/es/blog`, `/fr/blog` | 390, 768, 1440 | Navegador real + código |
| Post | `/en/blog/inventory-system-godot-4`, `/es/blog/inventory-system-godot-4` | 390, 768, 1440 | Navegador real + código |
| Privacy | `/en/privacy`, `/es/privacy`, `/fr/privacy` | 390, 768, 1440 | Navegador real + código |
| 404 | `/404` | 390, 768, 1440 | Navegador real + código |
| Login admin | `/admin/login` | 390 | Navegador real + código |
| Menú móvil | landing | 390, 320×568, 667×375 | Navegador real |
| Redirecciones | `/`, `/de/`, `/blog`, `/privacy`, `/en/blog/does-not-exist` | — | `curl` |
| Dashboard/editor admin | `/admin` | — | **Solo código** (no hay credenciales; no se inventó nada) |

### 2.2 Qué se evaluó solo desde código

- Dashboard, editor de posts y perfil (`AdminShell.vue`, `Dashboard.vue`, `AdminEditor.vue`, `AdminProfile.vue`) y las APIs (`src/pages/api/**`): requieren sesión.
- Lógica de caché del portafolio (`Portfolio.vue`), i18n (`src/i18n/i18n.ts`), middleware (`src/middleware.ts`) y tokens (`src/styles/global.css`) leídos junto con lo medido en vivo.

### 2.3 Capturas

Guardadas en el workspace de la sesión (nunca en el repo): `/home/seobryn/.hermes/cache/browser-use/workspace/sa-0-b8491537/capturas/`
`en-home-m/t/d`, `es-home-m`, `fr-home-m`, `en-blog-m/t/d`, `es-blog-m`, `fr-blog-m`, `en-post-m/t/d`, `es-post-m`, `privacy-es-m`, `privacy-fr-m`, `en-privacy-t/d`, `404-m/t/d`, `admin-login-m`, `en-menu-m`, `en-menu-320`, `en-menu-landscape`, `en-portfolio-m`, `en-lang-dropdown-d`, `en-contact-errors-m`.

### 2.4 Divergencias repo ↔ en vivo

El despliegue no coincide exactamente con `main` (p. ej. el `og:image` en vivo apunta a `raw.githubusercontent.com` mientras el repo usa `/og/orangeember-og.png`, que en vivo da **404**; el navbar del blog en vivo renderiza en inglés). Cada hallazgo indica si la evidencia es de navegador, de código, o de ambos.

---

## 3. Hallazgos por severidad

> Regla de priorización del estudio: **P0** = roturas y bloqueos (desborde, clave i18n en pantalla, contraste ilegal, duplicados/enlaces muertos) → días. **P1** = sistema visual y experiencia (tokens, hero, shell, navegación) → semanas. **P2** = pulido → ~1 semana.

### P0 — Roturas y bloqueos

**P0-1 · El blog en `/es` y `/fr` aparece vacío aunque hay posts traducidos**
- **Evidencia (navegador, 390 / 768 / 1440):** `/es/blog` y `/fr/blog` renderizan 14 tarjetas `data-post-lang="en"` en el DOM, **0 visibles**, y el empty state "No posts found". En cambio `/es/blog/inventory-system-godot-4` responde **200** con `<h1>Sistema de Inventario en Godot 4</h1>`. El `<title>` de `/es/blog` es inglés ("The Ember Blog | Orange Ember Studios") mientras el h1 se traduce a "El Blog de Ember" en cliente.
- **Causa (código):** `src/pages/[lang]/blog/index.astro:11` usa `const { lang = "en" } = Astro.props;` — en una página los parámetros viven en `Astro.params`, no en `Astro.props`, así que `lang` es siempre `"en"` en SSR: se filtran posts en inglés, el navbar/footer se construyen en `/en/` y el cliente, al filtrar por el idioma real de la ruta, oculta todas las tarjetas. El detalle sí usa `Astro.params` (`[slug].astro:5`).
- **Impacto:** un usuario hispanohablante/francófono ve un blog vacío y enlaces que lo sacan a inglés. Es el peor agujero de producto del sitio.

**P0-2 · El portafolio se vacía en la segunda visita (bug de caché de sesión)**
- **Evidencia (navegador, 390 y 1440):** primera carga con `sessionStorage` limpio → **3 tarjetas**; recarga con caché caliente (`portfolio:en`, 3 proyectos) → **0 tarjetas** y "No projects yet. Check back soon!" repetible en dos recargas. La API `/api/portfolio/projects?lang=en` devuelve 3 proyectos correctamente.
- **Causa (código):** `src/components/Portfolio/Portfolio.vue` — `readCache()` devuelve el payload `{ts, list}` (líneas 34–49) pero en `onMounted` se asigna directamente a `cachedProjects` (línea 70/97), que espera `PortfolioProject[]`; al no ser un array, `cachedProjects.length` es `undefined` y gana la rama `v-else` del empty state. Solo funciona la primera visita (cuando hay fetch real).
- **Impacto:** visitantes recurrentes ven el portafolio vacío. Es la sección que más vende del sitio.

**P0-3 · El header se desborda entre 768 y ~1000 px y deja controles inalcanzables**
- **Evidencia (navegador):** fila de nav `scrollWidth 979` vs `clientWidth 753` a 768×1024. Elementos fuera del viewport: selector de idioma **154 px** a la derecha, enlace Admin **211 px**, Donate **3 px**. A 820×1180: idioma 102 px, admin 159 px. A 900×900: idioma 22 px, admin 79 px. A 1024×768 ya cabe. El dropdown de idioma abierto queda **165 px** fuera a 768. La píldora "Work with us" se parte en dos líneas (h 58 px). `body`/`html` tienen `overflow-x: visible`: no hay máscara, simplemente los controles se dibujan fuera de la pantalla y no hay scroll horizontal para alcanzarlos (`Navbar.vue:114`, `Navbar.astro:34`).
- **Impacto:** en tablets pequeñas no se puede cambiar de idioma ni entrar a la cuenta; el CTA se deforma.

**P0-4 · Menú móvil: contenido inalcanzable en landscape/320, sin Escape ni focus trap, y bloqueo de scroll persistente al rotar**
- **Evidencia (navegador):**
  - 667×375 (landscape): primer ítem `top = -94`, último `bottom = 470`, `overflow-y: visible` → ítems cortados arriba y abajo **sin forma de scrollear**.
  - Escape con el menú abierto: **no cierra** (`openAfterEsc: true`, medido dos veces).
  - Foco: desde la hamburguesa, el tabulador recorre 11 ítems del menú y **escapa a "View Portfolio"/"Contact Us"/input"** con el menú abierto (sin trap).
  - Menú cerrado: **11 focusables** siguen siendo alcanzables (sin `inert` ni `aria-hidden`), porque solo está trasladado.
  - Abrir el menú en 390 y rotar a 1440: el menú pasa a `display:none` pero `body` queda con `overflow:hidden` inline; la rueda/gesto sintetizado **no scrollea** la página hasta limpiarlo a mano.
- **Código:** `Navbar.vue:61-81` (toggle con `document.body.style.overflow`), `Navbar.astro:173-226` (misma lógica).

**P0-5 · Contraste ilegal en CTA principal y textos pequeños**
- **Evidencia (navegador, 390 y 1440, medido sobre color computado):**

| Elemento | Tamaño | Ratio | Mínimo AA | Resultado |
|---|---|---|---|---|
| Texto blanco sobre CTA "View Portfolio" (extremo claro `#ff3400`) | 16px/600 | **3.66:1** | 4.5 | falla |
| "Statistics" (blog) | 10px/900 | **2.54:1** | 4.5 | falla |
| "Showing 9 of 14 stories" | 10px/900 | **3.72:1** | 4.5 | falla |
| Copyright / "Igniting Ideas since 2026" (footer) | 14px | **3.96:1** | 4.5 | falla |
| Fecha de tarjeta del blog (`text-gray-500`) | 12px | **4.19:1** | 4.5 | falla |
| h1 hero, extremo oscuro del gradiente (`#b30800`) | 48px | **2.69:1** | 3 (texto grande) | falla |
| Borde CTA secundaria `void-500` sobre fondo | — | **1.9:1** | 3 (UI) | falla |

- **Nota:** el h1 en gradiente del blog (extremo rojo 4.01) sí pasa para texto grande; el problema es el extremo oscuro del gradiente del hero y el texto blanco sobre el naranja claro de la CTA.

**P0-6 · El footer enlaza siempre a `/en/` en cualquier idioma, y no tiene selector de idioma**
- **Evidencia (navegador 390):** en `/es/`, `/es/privacy`, `/es/blog` y `/fr/blog` los enlaces del footer son `/en/`, `/en/#portfolio`, `/en/#services`, `/en/#about`, `/en/#contact`, `/en/privacy`.
- **Causa (código):** `src/components/Navigation/Footer.astro:6` `const lang = getCurrentLanguage();` → en SSR `getCurrentLanguage()` devuelve `"en"` (`i18n.ts:28`); el cliente solo traduce textos, no `href`.
- **Además:** el selector de idioma vive solo en el header/menú móvil; el footer no lo tiene en ninguna página (el checklist pide legal + idioma en el footer de todas las páginas). La sección "Legal" solo lista Privacy Policy.

**P0-7 · El `<title>` de cada página se sobrescribe con el título genérico del sitio**
- **Evidencia (navegador):** SSR `/en/privacy` → `Privacy Policy | Orange Ember Studios`; en el DOM tras hidratar → `Orange Ember - Game & App Studios` (y `og:title` igual). Lo mismo en `/en/blog` (`The Ember Blog | Orange Ember Studios` → genérico) y en 404.
- **Causa (código):** `Layout.astro:136` pone `data-i18n={titleKey}` (por defecto `meta.title`) en `<title>`, y `initI18n()`/`translateAll()` lo reescribe con la clave genérica (`i18n.ts:119-136`). Se pierde el título específico de cada página en la pestaña y en `og:title` al compartir tras JS.

**P0-8 · 404 sin shell ni idioma, y rutas comunes muertas**
- **Evidencia (navegador 390/768/1440 y curl):** `/404` responde 404 con `<h1>404</h1>`, "Page not found", **sin navbar, sin footer, sin selector de idioma**, copy solo en inglés ("Go Home" → `/en/` siempre). Existen `error404.title/message/description` en los 3 idiomas (`en.json`) sin usar. `/blog` y `/privacy` (sin locale) → **302 a `/404`**; `/de/` → 302 a `/404`. La página no se traduce aunque el visitante venga de `/es/...`.

---

### P1 — Sistema visual y experiencia

**P1-1 · Tap targets por debajo de 44×44 y acciones críticas escondidas en hover**
- **Evidencia (navegador 390):** hamburguesa **32×32**, logo **40×40**, enlaces del menú **32 de alto**, opciones de idioma **30 de alto**, Admin **28 de alto**, enlaces del footer **20 de alto**, email/X del contacto **24 de alto**.
- **Hover-only:** la tarjeta del portafolio esconde categoría/título/descripción con `translate-y-4 → group-hover:translate-y-0`: en 390 el bloque de contenido queda **15 px por debajo del borde** de la tarjeta (recortado por `overflow-hidden`), y la imagen con `mix-blend-luminosity opacity-60` solo se aclara con hover, que no existe en táctil. El icono de enlace externo es `opacity-0` hasta hover. (`Portfolio.vue:171-200`)

**P1-2 · URLs canónicas y hreflang apuntan a rutas que dan 404**
- **Evidencia (curl):** `/en/blog` declara `canonical https://orangeember.com/blog` y `hreflang=en` a `/blog`, pero `/blog` → **302 → /404**. Igual en `/en/privacy` (canonical `/privacy` → 404) y en posts (`/blog/inventory-system-godot-4` → 404). El sitemap lista `/en/...` mientras el canonical apunta a rutas sin locale. Se genera en `Layout.astro:49-56` al quitar el primer segmento `en`.

**P1-3 · Tipografía por debajo del suelo de 12px en el blog**
- **Evidencia (navegador 390/1440):** "Statistics" **10px**, "Showing:" y "Posts" **9px**, "Showing 9 of 14 stories" **10px** (`src/pages/[lang]/blog/index.astro:137-148,261`). Además son los mismos textos que fallan contraste (P0-5).

**P1-4 · `prefers-reduced-motion` no desactiva animaciones infinitas**
- **Evidencia (navegador, sin y con emulación `reduce`):** idénticos: `pulse 2s infinite` en los glows del hero y skeletons, `spin 1s infinite` en spinners, `animate-pulse` del punto del footer. `global.css:595` solo reduce las view-transitions, no las animaciones.

**P1-5 · El hero corta las CTAs en viewports cortos**
- **Evidencia (navegador 844×390 landscape):** hero `h-screen min-h-[600px]` → altura 600 con viewport 390; el contenido llega a `bottom = 524`, con lo que **los dos CTAs quedan por debajo del fold** sin indicio de scroll. En 390×844 vertical sí cabe.
- **Además:** tres escudos (favicon, navbar, hero) compiten en el primer viewport; no hay prueba social ni teaser del portafolio.

**P1-6 · i18n incompleto en atributos, etiquetas y tags**
- **Evidencia (navegador + código):** `aria-label` de secciones en inglés en todos los idiomas ("Our Services" `Services.astro:46`, "Portfolio Gallery" `Portfolio.vue:123`, "Our Story" `About.astro:7`, "Contact Us" `Contact.astro:8`). "Admin" y `title="Support us on Buy Me a Coffee"` están hardcodeados. Las etiquetas de las tarjetas del blog se muestran con el nombre crudo del tag (existen claves `tag.*` en los 3 idiomas). En `/es/blog` el label del selector dice "English 🇺🇸" aunque `html lang="es"`.
- **Positivo:** no se encontró ninguna clave cruda `nav.x`/`hero.x` visible en las páginas probadas, y el JSON de los 3 idiomas tiene las mismas 198 claves.

**P1-7 · Formulario de contacto sin semántica de errores ni ayudas de autofill**
- **Evidencia (navegador + código):** los 4 campos no tienen `required`, ni `autocomplete` (`name`, `email`), ni `aria-invalid`, ni `aria-describedby`; los mensajes de error no tienen `id` y el borde rojo aparece correctamente (verificado con submit vacío: 4 errores visibles a 12px). El botón queda `disabled` hasta que Turnstile responde, con `aria-busy="true"` y sin explicar el motivo; si Turnstile no carga, a los 15 s muestra error. El submit concatena en textContent "Ignite ConversationSending...". (`ContactForm.vue:343-506`)

**P1-8 · Login de admin con deuda de accesibilidad y de voz de producto**
- **Evidencia (navegador 390 + código `Login.vue`):** el heading principal es un **h2** ("Orange Ember CMS"), sin `<h1>`; **sin toggle de contraseña**; inputs sin `id`/`name`/`autocomplete` (`username`, `current-password`); labels sin `for`; el error es una única línea genérica, no por campo; no hay enlace de vuelta al sitio ni selector de idioma.

**P1-9 · Sistema de tokens a medias: dos paletas y 5+ escalas de radio**
- **Evidencia (código + DOM):** `global.css:3-56` define escalas OKLCH reales `ember/void/ash` (no alias), pero los componentes públicos usan además `orange-500`, `gray-400/500/900`, `white/5|10|20|30`, `#0b0f19`, `#13141a`, `#0d0d0d` (conteo en componentes públicos: 32 `gray-400`, 25 `white/10`, 16 `white/5`, 8 `orange-500`…). Radios en el DOM de la landing: 12, 16, 24, 32 px + pill; en el código conviven `rounded`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-[2rem]`, `rounded-full` (7+).
- **Sombras/glows** ad hoc (`shadow-[0_0_50px_rgba(255,91,13,0.15)]`, `blur-[120px]`…) sin escala.

**P1-10 · Menú móvil sin estado accesible cuando está cerrado**
- Ver P0-4: 11 focusables alcanzables con el menú cerrado, sin `aria-hidden`/`inert` (medido a 390).

**P1-11 · Sin skip link y foco visible inconsistente**
- **Código:** no existe skip link en `Layout.astro` ni en los layouts. Algunos enlaces tienen `focus-visible:ring`, otros no (p. ej. los iconos sociales del footer).

**P1-12 · Navegación y jerarquía de la landing incoherentes**
- El menú ordena **Portfolio → Services → About**, pero la página es **Services → Portfolio → About**. El footer no enlaza al Blog. Tras el hero no hay un CTA al blog. En 5 segundos un visitante entiende "estudio de juegos/apps" + 2 CTAs (bien), pero no ve evidencia del trabajo (portafolio) ni del blog.

**P1-13 · Espaciado y copy rotos en headings**
- `#portfolio h2` renderiza **"OurMasterpieces"** sin espacio (gap medido 0 entre spans). "What We  Forge" y "Forging the   Future of Play" llevan espacios dobles/sobrantes. La descripción del hero se repite idéntica en el footer. Los errores del contacto muestran el prefijo "● " dentro del propio texto traducido.

**P1-14 · Orden de headings en el post**
- **Evidencia (navegador):** en `/en/blog/inventory-system-godot-4` se salta de h1 a h3 (`orderBad: true`) porque el contenido del post empieza en h3.

---

### P2 — Pulido

**P2-1 · Fuentes servidas desde Google Fonts** (`Layout.astro:207-212`), no self-hosted; 32 KB de woff2 de Outfit en la carga. Riesgo de privacidad/tercero y de FOIT.
**P2-2 · Imagen de About externa de Unsplash** de 102 KB a `w=2070` servida a 390 px, sin `srcset`, sin `width/height` (CLS), sin `loading="lazy"` (`About.astro:74-78`). Imágenes de portafolio desde `raw.githubusercontent.com` sin optimizar. `og:image` en raw.githubusercontent; `/og/orangeember-og.png` del repo en vivo da 404.
**P2-3 · Componentes duplicados en dos tecnologías:** `Navbar.astro`/`Navbar.vue`, `PremiumSelect.astro`/`.vue`, `Portfolio.astro`/`.vue`, `ContactForm.astro`/`.vue`. Riesgo de divergencia (ya ocurre: el `.astro` no traduce "Admin"/"Donate" y el `.vue` sí usa claves).
**P2-4 · Banderas emoji** en un selector presentado como premium; mejor SVG monocromo.
**P2-5 · No hay tema claro** y el diseño actual lo haría costoso (mix-blend, `white/10`): recomiendo declarar el sitio dark-only y documentarlo, o diseñar un tema claro con tokens semánticos (no ambos a medias).
**P2-6 · Ilustración/fotografía propia:** el hero repite el escudo 3 veces y About usa una foto de stock genérica; no hay piezas visuales propias del estudio.
**P2-7 · 404 y empty states con salida:** 404 con shell e idioma; empty state del blog con CTA "leer en inglés"; tags traducidos.
**P2-8 · Selector de idioma sin semántica de listbox** (`aria-expanded`, `aria-haspopup`, `aria-selected`, `role`): medido `null` en todos.

---

## 4. Propuesta de rediseño por área (antes → después)

Principio del estudio: **base = columna móvil, desktop añade**. Un único componente por patrón, y el shell (header/footer) presente en todas las páginas.

### 4.1 Header / navegación

| Antes | Después |
|---|---|
| Fila única con 4 links + Work with us + Donate + idioma + admin desde 768 px → desborde 979 vs 753. | Escalones: **≥1280** fila completa (logo · nav · CTA · idioma · cuenta); **1024–1279** condensado (logo · nav · CTA · idioma; Donate y cuenta en menú "más"); **<1024** hamburguesa. |
| Menú móvil full-screen centrado sin scroll, sin trap, sin Escape; `body overflow:hidden` pegajoso al rotar. | **Drawer lateral** (`100svh`, `overflow-y:auto`, `overscroll-contain`), `inert`/`aria-hidden` cerrado, focus trap + Escape + devolución de foco, cierre al rotar a ≥1024 con limpieza de `overflow`. |
| Tap targets 28–40 px. | Mínimo **44×44** en todos los ítems, opciones de idioma incluidas. |
| "Admin" como icono sin texto en el nav público. | Cuenta secundaria (menú "más" o footer); el CTA primario es uno solo. |
| Iconos sin `aria-label` (hamburguesa, admin); botón de idioma sin `aria-expanded`. | `aria-label` en iconos, `aria-expanded`/`aria-haspopup`/`role="listbox"` en el selector. |

### 4.2 Hero

- **Antes:** `h-screen min-h-600`, 3 escudos, glows pulsando siempre, CTAs cortadas en landscape.
- **Después:** `min-h-[100svh]` con padding vertical y contenido que quepa (o scrollee) en cualquier alto; **un** escudo; tagline + h1 + una frase corta + 2 CTAs (primaria sólida, secundaria con borde ≥3:1 y texto claro); una línea de prueba ("Juegos, web y apps premium") o logos; glows estáticos que solo animan si no hay `prefers-reduced-motion`.

### 4.3 Secciones de la landing

- **Antes:** Services → Portfolio → About → Contact (≠ orden del menú); headings con espacios rotos; sin anclas con margen para el header fijo.
- **Después:** un solo orden (recomendado **Portfolio → Services → About → Contact** o alinear el menú al orden actual), `scroll-mt-24` en cada sección (hoy no existe: los anclas quedan bajo el header fijo), header de sección único (eyebrow + h2 + descripción + regla), y microcopy que explique el proceso (no solo adjetivos).

### 4.4 Portfolio

- **Antes:** contenido de tarjeta solo con hover (recortado 15 px en móvil), imagen apagada sin hover, empty state sin CTA, y la sección se vacía con caché caliente.
- **Después:** tarjeta con **contenido siempre visible** (categoría, título, 2 líneas de descripción y estado), imagen a opacidad plena en táctil (`@media (hover:hover)` para el efecto), badge de estado en una línea, `aspect-16/10` móvil / `16/9` desktop, skeleton con altura estable, empty state con CTA de contacto. **Corregir `readCache` para devolver `cached.list`.**

### 4.5 Blog

- **Antes:** en `/es` y `/fr` se ve vacío; textos de 9–10px; fechas 4.19:1; tags en inglés; tarjetas todas apuntando a `/en/`; título de pestaña en inglés.
- **Después:** `Astro.params` como fuente de `lang`; si un post no tiene traducción, mostrarlo con etiqueta "EN" y aviso (no ocultar todo); mínimo tipográfico **12px** y fechas ≥4.5:1; tags traducidos con `tag.*`; título de pestaña propio por página (`titleKey` específico o quitar `data-i18n` del `<title>`); filtros y orden con texto ≥12px; empty state con CTA.

### 4.6 Footer

- **Antes:** enlaces a `/en/` en todos los idiomas, solo Privacy, sin idioma.
- **Después:** `lang` derivado de `Astro.params` (no de `getCurrentLanguage()` en SSR), columnas Studio (Portfolio, Services, About, Blog, Contact), Legal (Privacy, Terms si aplica) y **selector de idioma** + "© año · social". Una sola descripción corta (no repetir el hero).

### 4.7 Selector de idioma

- **Antes:** botón sin semántica, opciones de 30 px, banderas emoji, label que puede discrepar del idioma real, ausente en el footer, fuera de pantalla a 768–1000.
- **Después:** un `LanguageSwitcher` único con `role="listbox"`, opciones ≥44 px con bandera SVG y nombre nativo, `lang` efectivo resaltado, persistencia por URL (no solo localStorage), disponible en header (desktop), drawer (móvil) y footer (todas las páginas).

### 4.8 Sistema de tokens / estilo

- **Antes:** escala `ember/void/ash` + Tailwind por defecto + hex sueltos; 7+ radios; sombras ad hoc; animaciones sin respeto a reduce.
- **Después:** una sola paleta de marca y **tokens semánticos** (`--surface-0..3`, `--text-hi/mid/low`, `--border-subtle/strong`, `--focus`, `--danger/success/warning`), prohibido `orange-500`/`gray-*`/`white/10` en componentes públicos; **escala de radio de 4** (8/12/16/24 + full), **3 sombras** (card/glow/focus), escala tipográfica con suelo de 12 px, y `@media (prefers-reduced-motion: reduce)` global que corta animaciones.

### 4.9 Formularios y auth

- **Antes:** contacto sin autocomplete/aria de errores; login sin toggle, sin autocomplete, con h2 y error global.
- **Después:** `label for`, `autocomplete` correcto, `required`, `aria-invalid` + `aria-describedby` a `<p id="error-…">` por campo, resumen de errores, toggle de contraseña, h1 en el login, enlace "volver al sitio" y error por campo. Botón de envío con estado explicado ("Verificando seguridad…") en vez de un disabled mudo.

### 4.10 404 y routing

- **Antes:** 404 sin shell, en inglés, "Go Home" a `/en/`; `/blog` y `/privacy` → 404.
- **Después:** 404 dentro de `Layout` con Navbar/Footer, copy desde `error404.*` en el idioma del visitante (fallback en), CTAs a Home/Blog/Contacto; redirección 301/302 de `/blog` → `/en/blog` y `/privacy` → `/en/privacy`; canonical/hreflang apuntando a rutas reales con locale.

---

## 5. Plan priorizado (P0 / P1 / P2) con esfuerzo

> Esfuerzo en días de un dev/diseñador full-stack. P0 = días, P1 = semanas, P2 = ~1 semana.

### P0 — Bloqueos (4–5 días)

| # | Ítem | Esfuerzo |
|---|---|---|
| P0-1 | Blog `/es` y `/fr` vacíos (Astro.params + links/título) | 0.5 d |
| P0-2 | Portafolio vacío con caché caliente (`readCache` → `.list`) | 0.5 d |
| P0-3 | Header 768–1000 desbordado (escalones y menú condensado) | 1 d |
| P0-4 | Menú móvil: scroll, Escape, focus trap, `inert`, rotación | 1 d |
| P0-5 | Contraste AA: CTA principal, microcopy del blog, footer, fechas, borde CTA secundaria | 0.5 d |
| P0-6 | Footer localizado + selector de idioma en footer | 0.5 d |
| P0-7 | `<title>`/`og:title` por página (no sobrescribir con `meta.title`) | 0.5 d |
| P0-8 | 404 con shell e idioma + redirects `/blog` y `/privacy` | 0.5 d |

### P1 — Sistema visual y experiencia (15–20 días)

| # | Ítem | Esfuerzo |
|---|---|---|
| P1-1 | Tap targets ≥44 px + eliminar acciones críticas hover-only (portafolio móvil) | 2 d |
| P1-2 | Canonical/hreflang a rutas reales | 0.5 d |
| P1-3 | Suelo tipográfico 12 px y contraste de fechas/filtros del blog | 1 d |
| P1-4 | `prefers-reduced-motion` global | 0.5 d |
| P1-5 | Hero `100svh` + jerarquía (1 escudo, prueba, CTAs visibles) | 2 d |
| P1-6 | i18n de atributos, tags, "Admin"/"Donate", labels de idioma | 1.5 d |
| P1-7 | Formulario de contacto accesible (autocomplete, aria, estados) | 1.5 d |
| P1-8 | Login admin (h1, toggle, autocomplete, errores por campo) | 1 d |
| P1-9 | Tokens: paleta única, escala de radio/sombra/tipo | 3 d |
| P1-10 | Menú móvil accesible (parte de P0-4, verificación con lector) | 0.5 d |
| P1-11 | Skip link y foco visible global | 0.5 d |
| P1-12 | Orden nav ↔ secciones, Blog en footer, CTA blog→contacto | 0.5 d |
| P1-13 | Espaciado/copy en headings y errores | 0.5 d |
| P1-14 | Orden de headings en post | 0.5 d |

### P2 — Pulido (~5–7 días)

| # | Ítem | Esfuerzo |
|---|---|---|
| P2-1 | Fuentes self-hosted (Outfit) | 0.5 d |
| P2-2 | Imágenes: `srcset`, dimensiones, lazy, OG propia | 1 d |
| P2-3 | Consolidar componentes duplicados (.astro/.vue) | 2 d |
| P2-4 | Banderas SVG en el selector | 0.5 d |
| P2-5 | Decisión y documentación del tema (dark-only o tema claro con tokens) | 0.5–2 d |
| P2-6 | Ilustración/fotografía propia (hero/About) | 1 d |
| P2-7 | 404/empty states con salida + tags traducidos | 0.5 d |
| P2-8 | Semántica listbox del selector | 0.5 d |

**Totales:** P0 ≈ 4–5 días · P1 ≈ 15–20 días · P2 ≈ 5–7 días.

---

## 6. Verificación de aceptación (cómo sabremos que está hecho)

- 768–1024 px: `nav.scrollWidth === nav.clientWidth` en 768, 820, 900 y 1024; selector de idioma y cuenta visibles o dentro de un menú alcanzable.
- Menú móvil: Escape cierra, el foco no sale del drawer, 0 focusables con el menú cerrado, `overflow` de body limpio tras rotar, todos los ítems alcanzables a 320×568 y 667×375.
- Portafolio: recargar 3 veces con caché caliente → siempre 3 tarjetas.
- `/es/blog` y `/fr/blog`: o muestran posts (propios o en con etiqueta), nunca el empty state con contenido disponible; nav/footer/título en el idioma de la ruta.
- Contraste: todo texto pequeño ≥4.5:1 y CTA ≥4.5:1 medido en los extremos del gradiente.
- Un `<h1>` por página, sin saltos de nivel en el post, título de pestaña propio por página.
- `prefers-reduced-motion: reduce` → 0 animaciones infinitas.
- 404 en el idioma del visitante con header/footer; `/blog` y `/privacy` redirigen.

---

## Anexo · Checklist del estudio (1–12)

| # | Regla | Resultado | Evidencia |
|---|---|---|---|
| 1 | Header sin desborde 768–1024; no enmascarar con overflow-x | **Falla** | 768: fila 979 vs 753; idioma 154 px y admin 211 px fuera. `body/html overflow: visible` (no hay máscara, hay clipping). |
| 2 | Idioma y cuenta alcanzables desde el menú móvil | **Pasa (parcial)** | Ambos están en el drawer a 390; pero opciones de 30 px y en landscape el drawer se corta sin scroll. |
| 3 | Tap targets ≥44; nada crítico solo hover | **Falla** | Hamburguesa 32, idioma 30, footer 20, admin 28; tarjeta de portafolio con contenido hover-only recortado 15 px en 390. |
| 4 | Suelo 12 px; contraste AA; extremo más claro del gradiente | **Falla** | Microcopy 9–10 px; CTA 3.66; footer 3.96; fechas 4.19; h1 hero extremo oscuro 2.69. |
| 5 | Un h1; planes/ítems como h2 | **Pasa (parcial)** | 1 h1 en todas las páginas; post con salto h1→h3; login con h2 como heading principal. |
| 6 | 3 locales; sin clave cruda; sin hardcodeos; `class=` no `className=` | **Falla (i18n)** | Sin claves crudas visibles; sí: footer siempre `/en/`, navbar/título en inglés en `/es/blog`, tags sin traducir, aria-labels en inglés. `className=` no aparece en .astro. |
| 7 | Números/precios por locale; sin sufijo duplicado | **Pasa** | Sin precios en el público; fechas con `toLocaleDateString` por locale ("Aug 24, 2026"). |
| 8 | Sin scale en card destacada móvil; badges de una línea | **Pasa** | No hay `scale-*` en cards móviles (solo hover); badge "In Development" 155×29 en una línea. |
| 9 | Scroll en el documento; scroll interno solo app-like | **Falla (parcial)** | Documento scrollea; menú móvil con body lock y sin scroll interno en landscape; bloqueo persistente al rotar. |
| 10 | Reduced-motion; drawers con trap y Escape; aria-label en iconos/FAB | **Falla** | Animaciones infinitas con reduce; menú sin trap ni Escape; hamburguesa/admin sin aria-label. |
| 11 | Tokens reales ≠ alias; ≤4 radios; footer legal + idioma en todas | **Falla** | Escalas reales OKLCH pero conviven con Tailwind por defecto; 5+ radios; footer sin idioma y con enlaces `/en/`. |
| 12 | Una voz de producto; toggle de contraseña; errores inline; autocomplete | **Falla** | Login sin toggle, sin autocomplete, error global; h2; contacto sin autocomplete/aria de errores. |
