# Amit Rasale — Portfolio

A responsive personal portfolio for Senior Python and Generative AI Engineer Amit Rasale.

## Run locally

Serve this directory over HTTP (ES modules and GLB loading require a web server), then open `index.html`. The site uses HTML, CSS, JavaScript, and Three.js from jsDelivr; no build step or package installation is needed.

## Optional 3D model

Place a `model.glb` file in the site root to replace the built-in developer desk. If the file is absent or cannot be loaded, the procedural desk is used; if WebGL is unavailable, the original portrait artwork remains visible.

## Test

Use the browser's responsive mode at a 390px viewport, scroll through About, Work, and Contact to see the camera transitions, and hover a project card with a mouse to test its tilt. Enable **Reduce motion** in your operating system to verify the static fallback and disabled motion.

## Certificates

The certificates section links to five Anthropic PDFs and six Udemy certificates, with previews for the Udemy certificates. The duplicate OpenAI API certificate is listed once. Certificate files remain in their original folders.

## Deploy

Pushes to `main` automatically publish the site through `.github/workflows/pages.yml`. The repository Pages source must be **GitHub Actions**; the deployment run publishes the live URL in its summary.

The original CV and LinkedIn export are intentionally excluded from version control. The portfolio links to public contact options instead.