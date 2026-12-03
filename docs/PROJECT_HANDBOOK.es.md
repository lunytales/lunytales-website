# Luny Tales · Manual técnico

[English](PROJECT_HANDBOOK.md) · [Inicio y puesta en marcha](../README.md) · [Flujo de integración](../CONTRIBUTING.md)

La rama `main` de [lunytales/lunytales-website](https://github.com/lunytales/lunytales-website) contiene el código y la documentación vigentes. [lunytales.com](https://lunytales.com/) es el dominio público. El cierre de LUNY-008 deja el sitio en mantenimiento y conserva la experiencia aprobada.

## Producto e idiomas

- **Luny Tales** es la marca del sitio. Las portadas `/` y `/en/` comparten el mismo layout, componentes, arte de Luny y sistema de movimiento.
- **Cuentos Luna** es la skill gratuita disponible en español. Su CTA abre en otra pestaña el Quick Link de `SITE_CONFIG.alexaActivationUrlEs`. La invocación original está en `SITE_CONFIG.alexaVoiceCommandEs`. El texto accesible del CTA avisa de la nueva pestaña.
- **Luna Stories** es la futura skill en inglés. La burbuja dice «Coming to Alexa...» y el CTA visual «Coming soon in English» comunica disponibilidad futura como texto, sin enlace ni comando en inglés. «How it works» lleva a `/en/#como`, con instrucciones para Cuentos Luna en español. El estado futuro también se refleja en la FAQ y los metadatos ingleses.
- El libro digital sigue siendo un producto comercial. El checkout de Hotmart y la demo PDF se seleccionan por idioma en `src/config/site.ts`. La sección enlazable de compra es `#comprar`.

Los diccionarios `src/i18n/es.ts` y `src/i18n/en.ts` son pares. `src/i18n/index.ts` comprueba tipos, claves y forma de los arrays, incluidos los objetos anidados. Al cambiar una clave compartida, modificar ambos diccionarios y ejecutar el tipado y el build. Las páginas legales y las landings tienen contenido propio en sus archivos Astro. El layout selecciona el idioma del documento y enlaza cada ruta con su equivalente.

## Arquitectura y rutas

Astro 5.18.1 genera HTML estático en `dist/` mediante `astro.config.mjs`. El lockfile fija las resoluciones, incluidas Bootstrap 5.3.8, GSAP 3.15.1 y `@astrojs/sitemap`. JavaScript de cliente vive en `src/scripts/` y `public/assets/js/`. Los paquetes compilados se sirven desde `/_astro/`.

| Área | Fuente |
| --- | --- |
| Shell, navegación, footer, recursos comunes y cookies | `src/layouts/SiteLayout.astro`, `public/assets/js/` |
| Portadas y composición del hero | `src/components/HomePage.astro`, `HeroLayout.astro`, `HeroDialogue.astro` en `src/components/` |
| Tarjetas y FAQ | `src/components/StoriesCards.astro`, `src/components/FaqSection.astro` |
| Textos compartidos y configuración pública | `src/i18n/`, `src/config/site.ts` |
| Canonical, alternates, previews y JSON-LD | `src/lib/seo.ts`, `src/lib/structured-data.ts`, `src/pages/robots.txt.ts` |
| Estilos | Bootstrap local, `public/styles.css` y módulos de portada en `src/styles/` |
| Recursos versionados | `public/assets/`, incluidas imágenes, iconos y demos PDF |
| Comprobaciones y CI | `tests/`, `.github/workflows/deploy.yml` |

| Página | Español | English |
| --- | --- | --- |
| Portada | `/` | `/en/` |
| FAQ | `/faq/` | `/en/faq/` |
| Privacidad | `/privacy/` | `/en/privacy/` |
| Términos | `/terms/` | `/en/terms/` |
| Landing de cuentos | `/3-cuentos-para-dormir/` | `/en/3-minute-bedtime-stories/` |

Las diez rutas usan barra final y canonical al dominio público, con `hreflang` ES, EN y `x-default`. El grafo de portada y landings incluye `Organization`, `WebSite` y `CreativeWorkSeries`. Las FAQ generan `FAQPage`. `/sitemap.xml` copia el índice generado, que enlaza directamente a los XML de URLs. `/lunytales-v2` y su variante con barra son redirecciones 301 de `public/_redirects` y quedan fuera del sitemap. Cloudflare Pages usa el `404.html` bilingüe de Astro para rutas y recursos inexistentes.

## Responsive y recursos gráficos

- El shell carga Bootstrap local y después `public/styles.css`. El hero de portada añade `hero-motion.css`, `hero-mobile.css` y `hero-ambient.css`. `home-section-motion.css` limita las transformaciones de entrada a las superficies marcadas de las portadas.
- El hero usa la altura disponible después de la navegación. `public/assets/js/nav.js` actualiza `--hero-nav-height` con `ResizeObserver`. La composición compacta y la de dos columnas responden a ancho, altura, orientación, aspecto y tipo de puntero. El hero puede crecer con su contenido.
- El SVG `cuentos-luna-hero.svg` corresponde a ES y `luna-stories-hero.svg` a EN. Comparten el espacio de composición. En tablet y escritorio, CSS escala el SVG inglés de manera independiente de GSAP.
- `hero-bg.webp` y `hero-bg-mobile.webp` mantienen el fondo ambiental con `cover`. La escena usa los WebP `mascota-hero-es-{352,512,768,1022}.webp` mediante `srcset` y `sizes`, con dimensiones reservadas y carga prioritaria junto al logo. Las FAQ usan `luny-faq-{512,768,1024}.webp`.
- Las portadas de Timo, Galen y Lira tienen variantes de 384, 640 y 1100 px con carga diferida. Las demos son `public/assets/demo/demo.pdf` y `public/assets/demo/demo_eng.pdf`. Los SVG y los tamaños WebP usados se versionan para que puedan reconstruirse desde un clon. Al sustituir un recurso, revisar referencias, proporciones, transparencia y encuadre en ambos idiomas. Mantener las dimensiones reservadas y las variantes acordes al tamaño de renderizado.

## Movimiento y accesibilidad

GSAP procede del paquete npm bloqueado en el lockfile. Las entradas dependen de JavaScript como mejora progresiva sobre HTML completo. Las hojas de estilo, renders estáticos, enlaces y textos son utilizables con JavaScript desactivado.

### Entrada del hero

`HomePage.astro` prepara la entrada antes de pintar si hay movimiento habilitado y queda margen de los 420 ms desde la navegación. Se espera la decodificación del logo y la mascota antes de iniciar `src/scripts/hero-motion.ts`. El logo y Luny abren la secuencia y la burbuja los sigue. Después entran el H1, la descripción y los CTA, escalonados en la composición compacta. Si la carga excede el margen o falla, se muestra la composición final. Al interactuar con los CTA, el código los revela en el acto. El movimiento reducido muestra la composición final.

### Universo estrellado

`HeroAtmosphere.astro` define estrellas, polvo, bokeh y estrella fugaz sobre el fondo estático. El cielo completo incluye siete destellos, 24 partículas de polvo, cinco de bokeh y una estrella fugaz. El CSS define capas y densidad según el viewport. `hero-ambient-loader.ts` espera la carga y el fin de la entrada del hero. `hero-ambient.ts` reproduce la ambientación cuando el hero está visible y la pestaña activa. El botón de pausa y reanudación controla ese ciclo durante la visita. El modo de movimiento reducido desactiva las líneas de tiempo ambientales y conserva el fondo.

### Secciones inferiores

`home-section-motion-loader.ts` espera la carga inicial y la proximidad de una sección marcada. Descarga `home-section-motion.ts` con ScrollTrigger del mismo paquete GSAP. Las marcas `data-motion-section` y `data-motion` viven en las portadas. `StoriesCards` activa sus marcas mediante la prop `motion`. Las landings usan las tarjetas estáticas y las páginas secundarias carecen del cargador.

- **Descubrimiento**. El encabezado asciende. Las cuatro tarjetas se escalonan con giros alternos y expansión elástica breve. Sus notas entran después.
- **Cuentos**. Las tarjetas se escalonan, las ilustraciones se revelan con máscaras diagonales y recuperan su escala original. Después se revela el texto y los CTA tienen su propia entrada al acercarse al viewport. El recorte existente de la ilustración limita su expansión a la tarjeta.
- **Cómo funciona**. Las tarjetas entran desde izquierda, abajo y derecha en escritorio. Los iconos y textos tienen movimientos propios. En móvil se usa un desplazamiento vertical por tarjeta.

ScrollTrigger dispara entradas de una sola ejecución por visita. En escritorio se forman grupos por fila. En tablet, Descubrimiento agrupa de dos en dos con el resto en entradas individuales hasta el breakpoint de escritorio. Móvil activa cada tarjeta al acercarse a su posición. El módulo conserva visible lo que ya está en pantalla al inicializarse. Anclajes, foco y saltos rápidos llevan al estado final. Los contextos restauran estilos y se limpian al cambiar las condiciones de medios, salir de la página o activar movimiento reducido. El scroll y la restauración de posición siguen siendo nativos.

### Controles accesibles

El layout ofrece un salto a `#main` que conserva ruta y query y mueve el foco. Los anclajes, el foco visible, las etiquetas de nueva pestaña, las etiquetas del control del cielo y el idioma del documento forman parte del comportamiento de revisión. El cielo es decorativo y queda oculto a tecnologías de asistencia. Validar teclado, movimiento reducido y contenido sin JavaScript al cambiar animaciones.

La aceptación de LUNY-008 midió **0,76 kB gzip** adicionales en la entrada y **20,0 kB gzip** diferidos. En 24 cargas de laboratorio con caché fría, 100 ms de latencia y 1,6 Mb/s de descarga, las medianas de LCP variaron de −24 a +20 ms frente a LUNY-007 y el CLS fue 0. Son medidas de laboratorio, con CPU ×4 en móvil, para la comparación del corte.

## Configuración pública y analítica

`src/config/site.ts` centraliza origen, rutas, Quick Link, checkout y el identificador temporal público de GA4 `G-8RCWV9MWFQ`. `astro.config.mjs` usa el mismo origen para generar el sitemap. La compilación local y las pruebas solo requieren Git, Node, npm y, para pruebas de navegador, los binarios de Playwright. El build funciona sin archivos de configuración locales ni credenciales de proveedores.

| Señal | Efecto |
| --- | --- |
| `PUBLIC_DEPLOY_ENV=preview` o `staging`, `PUBLIC_IS_STAGING=true`, o `CF_PAGES` con rama no principal | Preview con `noindex,nofollow` y `Disallow: /`. |
| `PUBLIC_DEPLOY_ENV=production` sin otras señales de staging activas | Meta `index,follow` y robots `Allow: /`. |
| `PUBLIC_ASSET_VERSION` opcional | Sufijo de caché para `styles.css` y scripts públicos que lo consumen. Los bundles de Astro llevan hash. |

`consent.js` mantiene GA4 y Meta sin cargar hasta la aceptación. Al retirar el consentimiento, se descartan eventos pendientes, se revoca Meta y se desactiva GA4. El estado se comparte entre pestañas del mismo origen. Con `trackingGate: true`, checkout y demo requieren también `?track=1`. Ambas demos reportan `ViewDemo`. Los indicadores de staging controlan indexación. La separación de propiedades de analítica por entorno sigue pendiente. Los valores públicos y las variables `PUBLIC_*` se exponen al navegador.

## Pruebas e integración

El [README](../README.md) contiene los comandos completos para un clon nuevo. `tests/site-smoke.test.mjs` cubre las diez rutas, SEO, sitemap, robots, 404, enlaces, consentimiento simulado, skip link y hero. `tests/home-section-motion.test.mjs` cubre el ciclo de vida del movimiento, los grupos por viewport, limpieza, carga tardía y fallida, teclado, anclajes, saltos, movimiento reducido y ausencia en páginas secundarias. `npm run test:smoke` ejecuta ambos archivos y usa Chromium por defecto. `npm run test:motion` ejecuta solo la suite de movimiento. `MOTION_BROWSERS=chromium,firefox,webkit` amplía esa suite localmente. `SMOKE_BASE_URL` elige el servidor y `SMOKE_STAGING=1` exige la política de preview.

GitHub Actions corre `npm ci`, tipado y los builds de producción y preview con 19 comprobaciones en Chromium por modo. El workflow de `main` también verifica después de la integración. La configuración de CI sigue instalando Node 20 para npm. Usar Node 24 LTS para trabajo local nuevo y cotejar el pendiente de alineación antes de cambiar CI o Pages.

## Infraestructura y despliegue

Cloudflare Pages publica automáticamente desde `main` y genera previews para las ramas habilitadas. GitHub Actions valida las compilaciones. La configuración reproducible del proyecto apunta al repositorio, toma `main` como rama de producción, ejecuta `npm run build` desde la raíz y sirve `dist/`. La cuenta titular de Luny Tales conserva los controles de integración, imagen de build, variables por entorno, DNS, dominio y cabeceras. El dominio público está detrás del proxy y TLS de Cloudflare. Confirmar los valores efectivos en esa cuenta antes de migrar o recrear el proyecto. [Imagen de build de Pages](https://developers.cloudflare.com/pages/configuration/build-image/)

La redirección 301 de `www.lunytales.com` vive en Cloudflare Single Redirects. Envía HTTP y HTTPS a `https://lunytales.com` conservando la ruta y la cadena de consulta. [Configuración aplicada y evidencia HTTP](LUNY-GROWTH-001.md)

Para construir localmente basta acceso al repositorio y al registro npm. Documentar los nombres de variables y el propósito de los accesos. GitHub requiere permisos de rama y PR para publicar. Cloudflare requiere los permisos del proyecto y DNS para administrarlos. Las consolas de Alexa, Hotmart, GA4 y Meta se usan para sus verificaciones o cambios propios. Las credenciales pertenecen a los mecanismos de autenticación de cada proveedor y al gestor de secretos autorizado.

En una publicación, revisar en el PR los checks `CI Checks` y `Cloudflare Pages` para el SHA exacto. Abrir el alias de rama y usar la URL inmutable del check para verificar un build específico. Comprobar el bloqueo de indexación en preview. Tras fusionar, comprobar el check de Pages del SHA de `main`, ambas portadas públicas, los recursos del build y el suite de humo con analítica simulada. Una regresión confirmada se revierte mediante un PR que revierte el commit integrado y se vuelve a comprobar la versión publicada. [Flujo de integración](../CONTRIBUTING.md)

## Pendientes de mantenimiento

| Pendiente | Estado verificado y siguiente comprobación |
| --- | --- |
| Node y automatización de CI | GitHub Actions instala Node 20 para npm y reporta la retirada del runtime de las acciones `checkout@v4` y `setup-node@v4`. Alinear a Node 24 LTS en otra intervención, tras confirmar la imagen y `NODE_VERSION` de Pages. [Soporte de Node](https://nodejs.org/en/about/previous-releases) · [Runtime de Actions](https://blog.github.com/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/) |
| Alias raíz de Pages | `lunytales-website.pages.dev` devolvía 200 con canonical a lunytales.com el 3 de diciembre de 2026. Queda pendiente acordar su redirección permanente, preservando ruta y consulta y manteniendo independientes los aliases de preview. [Redirección de pages.dev](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/) |
| Analítica | Confirmar la propiedad GA4 definitiva, separar preview y producción y verificar los eventos con las cuentas de los proveedores. La revisión del aviso web de privacidad corresponde a Producto. |
| Dependencias | `npm audit` del 3 de diciembre de 2026 reportó seis paquetes afectados, incluidos Astro y dependencias transitivas. El artefacto público es HTML y recursos estáticos, sin runtime de servidor Astro. Repetir el análisis y comprobar la exposición de build y desarrollo antes de actualizar. [Evaluación histórica LUNY-001A](LUNY-001A.md) |
| Políticas del edge | La portada pública observada envía HSTS, `X-Frame-Options` y `Permissions-Policy`. La CSP de la portada continúa pendiente de una intervención autorizada que compruebe scripts propios y de terceros. |
| Recursos heredados | `public/assets/img/` conserva arte de etapas previas, como `logo2.svg` y `hero-title-en.svg`. Revisar referencias externas, navegación directa y caché antes de retirar recursos. |
| Validación física | El Quick Link se comprueba por HTTP. La apertura de la skill requiere un dispositivo o aplicación Alexa vinculados. Las mediciones responsive y de movimiento de este cierre usan navegadores automatizados. |

[LUNY-001A](LUNY-001A.md) conserva evidencia del corte previo. La operación vigente se describe en este manual.
