# Amit Rasale — Portfolio

A responsive personal portfolio for Senior Python and Generative AI Engineer Amit Rasale.

## Run locally

Serve this directory over HTTP (ES modules and GLB loading require a web server), then open `index.html`. The site uses HTML, CSS, JavaScript, and Three.js from jsDelivr; no build step or package installation is needed.

## Optional 3D model

Place a `model.glb` file in the site root to replace the built-in developer desk. If the file is absent or cannot be loaded, the procedural desk is used; if WebGL is unavailable, the original portrait artwork remains visible.

## Test

Use the browser's responsive mode at a 390px viewport, scroll through About, Work, and Contact to see the camera transitions, and hover a project card with a mouse to test its tilt. Enable **Reduce motion** in your operating system to verify the static fallback and disabled motion.

## Certificates

The certificates section displays all certificates by default and has provider filters for five Anthropic PDFs and six Udemy certificates, with local image previews. The duplicate OpenAI API certificate is listed once. Certificate files remain in their original folders.

## Skills and logos

Technology marks are stored locally in `assets/logos/` as PNG files, so the skills section does not depend on a third-party icon service at runtime. The toolkit includes database/vector-store technologies, AWS services, and Azure AI services. Most brand marks are from Simple Icons; AWS and Azure use Devicon assets. Small concept badges are used where a skill or product has no available icon in those sets. Brand names and marks remain the property of their respective owners.

The selected-work cards summarize projects and responsibilities described in Amit's supplied profile materials. Contact details include a phone link because Amit requested it for the public portfolio.

## Résumé

The supplied résumé PDF is included for public in-browser preview and download. It is the original, unredacted file, as requested.

## Portfolio assistant

The floating portfolio guide searches page content locally and links to matching sections. It does not call an LLM or require an API key, so answers are limited to information on this page.

## Deploy

Pushes to `main` automatically publish the site through `.github/workflows/pages.yml`. The repository Pages source must be **GitHub Actions**; the deployment run publishes the live URL in its summary.

If Pages is not enabled yet, the repository owner must enable it in **Settings → Pages** and select **GitHub Actions** as the build source. The raw LinkedIn export remains ignored by Git and is not published.