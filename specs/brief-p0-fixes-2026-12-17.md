# Brief: Fixes P0 de UX — orangeember.com

Rol: Web Developer (ecoder, Orange Ember Studios). Orquestador: Ember. Fecha: 2026-12-17.
Worktree de trabajo (TODO ahí): /home/seobryn/Projects/worktrees/website-p0 (rama fix/p0-ux, base 98f8439). NO toques el repo principal /home/seobryn/Projects/website.
Auditoría fuente con evidencia completa: /home/seobryn/Projects/website/specs/redesign-ux-proposal-2026-12-17.md (leer §3 P0 antes de empezar).

## Disciplina de edición (obligatoria)
- NO regeneres archivos completos: solo patch incremental (old_string/new_string ≤40 líneas cada uno).
- Lectura por regiones: read_file con offset/limit ≤150. Si el cambio exige entender el archivo completo, lee en regiones encadenadas.
- Si 2 patches consecutivos salen malformados: DETENTE y reporta el estado exacto (qué quedó aplicado, qué no).
- PROHIBIDO `git checkout/stash/clean/restore` sobre cualquier archivo (tree limpio ajeno se destruye igual). No hagas commit (integrar es de Ember).
- Código final SIN comentarios: si algo necesita comentario, renómbralo o divídelo.
- Stack del repo: Astro 5 + Tailwind v4 + Vue 3 islands (NO Preact/React aquí), i18n en/es/fr vía src/i18n/translations/*.json. Cloudflare Workers SSR (`@astrojs/cloudflare`).

## Alcance: P0-1, P0-3, P0-4, P0-5, P0-6, P0-7, P0-8 (P0-2 NO: el bug de caché del portfolio ya está corregido en main; no lo toques)

### P0-1 · Blog /es y /fr vacío
- Archivo: /home/seobryn/Projects/worktrees/website-p0/src/pages/[lang]/blog/index.astro — línea 11: `const { lang = "en" } = Astro.props;` → debe leer `Astro.params.lang` con fallback "en". Confirma que todo el resto del archivo usa ese `lang` (nav/footer/título del blog heredan de él).
- Aceptación: la página SSR de /es/blog genera nav/footer con hrefs /es/... y tarjetas con data-post-lang="es".

### P0-3 · Header desbordado 768–1024
- Archivos: src/components/Navigation/Navbar.astro (226 l) y Navbar.vue (219 l).
- Evidencia: a 768×1024 la fila mide scrollWidth 979 vs clientWidth 753; selector de idioma a 154 px fuera, Admin a 211 px, Donate a 3 px; a 820: 102/159; a 900: 22/79; a 1024 ya cabe. Dropdown de idioma abierto a 768: 165 px fuera. "Work with us" parte en 2 líneas.
- Fix requerido: entre 768 y ~1024 px los controles de idioma + admin (y el dropdown) deben caber y ser alcanzables. Diseño sugerido (elígelo por simplicidad): usar el menú hamburguesa en todo el rango <1024 en lugar de la fila completa, o compactar con íconos + reducir paddings. El dropdown de idioma debe abrirse alineado al borde visible (clamp a la derecha).
- Aceptación: a 768, 820, 900 y 1024×768: scrollWidth de la fila ≤ clientWidth y selector de idioma + admin clicables dentro del viewport.

### P0-4 · Menú móvil
- Archivos: los mismos Navbar (ambas implementaciones).
- Evidencia: a 667×375 primer ítem top=-94 y último bottom=470 con overflow-y visible; Escape no cierra; 11 focusables del fondo alcanzables con menú abierto; abrir menú en 390 y rotar a desktop deja body overflow:hidden y bloquea el scroll (Navbar.vue:61-81, Navbar.astro:173-226).
- Fix requerido: (a) el panel del menú scrollea verticalmente cuando excede el viewport; (b) Escape cierra y devuelve el foco al botón hamburguesa; (c) focus trap dentro del menú mientras está abierto (tab cicla dentro) y fondo con inert/aria-hidden; (d) el handler de overflow de body se limpia también en cambio de breakpoint (matchMedia/resize), no solo al cerrar.
- Aceptación: con menú abierto a 667×375 todos los ítems alcanzables por scroll; Escape cierra; con menú cerrado 0 focusables del panel accesibles; rotar 390→1440 con menú abierto restaura el scroll del body.

### P0-5 · Contraste AA
- Archivos: src/styles/global.css (617 l) y las clases de los componentes citados.
- Evidencia medida (ratio mínimos AA 4.5 texto / 3 grande):
  - texto blanco sobre CTA naranja claro (#ff3400): 3.66 → oscurecer el extremo claro del gradiente del CTA o subir peso/fondo hasta ≥4.5.
  - h1 hero, extremo oscuro del gradiente (#b30800): 2.69 (texto grande, mín 3) → aclarar extremo oscuro ≥3.
  - "Statistics" 10px: 2.54; "Showing 9 of 14" 10px: 3.72; footer 14px: 3.96; fechas blog 12px: 4.19; borde CTA secundaria: 1.9 (mín 3).
- Reglas: usa tokens/variables del repo; si una variable no cubre el caso, ajústala en global.css en vez de hardcodear hex en el componente. Los tamaños <12px del blog (P1-3 relacionado) suben a ≥12px aquí solo si el cambio es de clase existente (p. ej. text-[10px]→text-xs); NO reestructures el blog.
- Aceptación: cada elemento listado mide ≥4.5:1 (o ≥3:1 para texto grande/borde), verificado con cálculo de contraste sobre los colores computados.

### P0-6 · Footer siempre /en/ + sin idioma
- Archivo: src/components/Navigation/Footer.astro (139 l).
- Evidencia: en /es/ y /fr/ los hrefs del footer son /en/... (línea 6: getCurrentLanguage() devuelve "en" en SSR).
- Fix: derivar lang de la URL actual (Astro.url.pathname segmento 1) con fallback "en"; enlaces relativos al locale real. Añade un selector de idioma compacto en el footer (reutiliza las traducciones existentes; las 3 cadenas nuevas que necesites van en los 3 locales de una vez).
- Aceptación: en /es/ los hrefs del footer apuntan a /es/... y hay selector de idioma en el footer en las 3 páginas tipo.

### P0-7 · <title> sobrescrito
- Archivo: src/layouts/Layout.astro (235 l), líneas ~130-140: data-i18n en <title> hace que translateAll() lo reescriba con meta.title genérico (i18n.ts:119-136).
- Fix: el título específico de página NO debe ser sobrescrito por el genérico al hidratar (og:title igual). Enfoque mínimo: quitar el data-i18n del <title>/og:title o excluir claves de título en translateAll; el SSR ya pone el título correcto por página.
- Aceptación: /en/privacy tras carga completa tiene document.title = "Privacy Policy | …"; /es/blog tiene título en español.

### P0-8 · 404 sin shell ni idioma + rutas muertas
- Archivos: src/pages/404.astro (18 l), src/middleware.ts (62 l), Layout.astro si hace falta.
- Evidencia: /404 sin navbar/footer/idioma, copy solo inglés ("Go Home" → /en/); error404.* existe en los 3 locales sin usar. /blog y /privacy (sin locale) y /de/ → 302 a /404.
- Fix: (a) 404 renderiza con shell (navbar+footer) y usa error404.title/message/description con lang del primer segmento de la URL referida o "en" si no hay; (b) en middleware, /blog → /en/blog, /privacy → /en/privacy, /de/... → /en/ equivalentes en vez de soltar en 404.
- Aceptación: /404 muestra navbar y footer; /blog responde 200 con contenido de blog (o 302 a /en/blog que responde 200); /de/ no cae en 404.

## Criterios de aceptación globales (los corre Ember, tú también córrelos)
1. `pnpm install` en el worktree si falta node_modules (usa pnpm; nunca npm).
2. `pnpm build` exit 0.
3. `pnpm test` (vitest --run) exit 0; si un test existente se rompe por el cambio legítimo, ajústalo y dilo en el reporte.
4. `pnpm exec tsc --noEmit` sin errores nuevos (los preexistentes se listan y no se tocan).
5. Greps de confirmación: blog/index.astro contiene `Astro.params`; Footer.astro no contiene `getCurrentLanguage()`; Layout.astro no aplica data-i18n a <title>.
6. Cero comentarios añadidos en el código final.

## Reglas finales
- No toques specs/, ni archivos fuera del worktree, ni P0-2 (Portfolio.vue queda intacto).
- No inicires dev servers para "comprobar": entrega por build/tests/lectura; la verificación de navegador la hace Ember.
- Al terminar reporta: archivos tocados (ruta + resumen del cambio), estado de cada criterio de aceptación con tu propia corrida, y cualquier detención por disciplina de edición.
