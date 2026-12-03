# Luny Tales

**Digital Product · Web · Voice · Multimedia**

Experiencia multimedia de cuentos infantiles para leer y escuchar en familia. Este repositorio contiene el sitio web público, construido con Astro en español e inglés.

- **Luny Tales** es la marca.
- **Cuentos Luna** es la skill gratuita disponible en español en Amazon Alexa.
- **Luna Stories** es la futura skill en inglés. La portada inglesa anuncia su disponibilidad futura.
- **A dormir en 3 cuentos** es el libro digital. El checkout y la demo se seleccionan por idioma.

[Español](https://lunytales.com/) · [English](https://lunytales.com/en/) · [Repositorio de Alexa](https://github.com/lunytales/skill-amazon-luny-tales)

Creado por Joel Mencía · Product Owner y Product Designer.

## Puesta en marcha desde un clon nuevo

Instala Git, Node.js 24 LTS y npm. El workflow actual de CI instala Node 20 para reproducir su entorno vigente. La aplicación genera archivos estáticos y puede compilarse con los archivos versionados y acceso al registro npm.

```bash
git clone https://github.com/lunytales/lunytales-website.git
cd lunytales-website
npm ci
npm run dev
```

Astro muestra la URL local de desarrollo. Abre `/` y `/en/` para revisar los dos idiomas. `npm run build` genera `dist/`. Edita las fuentes para regenerarlo.

## Validación local

Para comprobar el artefacto de preview, ejecuta lo siguiente en una terminal:

```bash
npm run check
npx playwright install chromium
PUBLIC_DEPLOY_ENV=preview npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Con el servidor activo, ejecuta en otra terminal:

```bash
SMOKE_STAGING=1 npm run test:smoke
```

En Linux, usa `npx playwright install --with-deps chromium` si el sistema carece de las bibliotecas de navegador. Para reproducir el modo de producción, recompila con `PUBLIC_DEPLOY_ENV=production`, reinicia el preview y ejecuta `SMOKE_STAGING=0 npm run test:smoke`. La suite simula el consentimiento y los proveedores de analítica. `SMOKE_BASE_URL` admite un servidor o preview distinto de `http://127.0.0.1:4173`.

Para comprobar el movimiento en los tres motores, instala también Firefox y WebKit:

```bash
npx playwright install chromium firefox webkit
MOTION_BROWSERS=chromium,firefox,webkit npm run test:motion
```

## Documentación y despliegue

- [Manual técnico en español](docs/PROJECT_HANDBOOK.es.md) · [Technical handbook in English](docs/PROJECT_HANDBOOK.md). Arquitectura, rutas, i18n, recursos, movimiento, accesibilidad, operación y pendientes.
- [Flujo de integración](CONTRIBUTING.md). La rama `main` es la referencia. GitHub Actions valida los cambios y Cloudflare Pages publica producción desde `main` y genera previews de rama.
- [Evidencia histórica de LUNY-001A](docs/LUNY-001A.md). El manual técnico contiene el estado operativo vigente.
