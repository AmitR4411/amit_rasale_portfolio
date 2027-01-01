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

The floating portfolio guide calls the Python API for grounded AI answers and source links. If the API is unavailable, the browser falls back to local portfolio search. The backend fetches `PORTFOLIO_URL` (falling back to the local `index.html`), reads `amitinfo.md`, indexes both with local BM25 retrieval, and exposes the retrieval function as an MCP tool used by the LangGraph flow.

Install `requirements-ai.txt`, provide `amitinfo.md` beside `ai_assistant.py` (or set `AMIT_INFO_PATH`), then run `python ai_assistant.py` (local URL: `http://127.0.0.1:8010`). An API key is optional: automatic selection prefers the largest installed non-embedding Ollama chat model, then detects configured provider keys (OpenAI, Anthropic, Google Gemini, Cohere, Groq, OpenRouter, DeepSeek, Mistral, Together, Fireworks, NVIDIA, xAI, Perplexity, Cerebras, and Azure OpenAI), then runs citation-linked, extractive local search without an LLM. Set `AI_PROVIDER` to force a provider or `offline`; `OLLAMA_MODEL` selects an installed Ollama model. The default OpenAI model is `gpt-4o-mini`; use provider-specific `*_MODEL` environment variables to override provider defaults. `AI_API_KEY` plus `AI_BASE_URL` supports other OpenAI-compatible endpoints. `amitinfo.md` is git-ignored; upload it separately to a hosted backend. In provider mode, the profile and retrieved excerpts are sent to the configured model provider; use only public professional information. Never put API keys in the page or repository. GitHub Pages cannot host the Python API: run this service separately and set the widget's `data-api-url` to its `/api/chat` URL. Configure `ALLOWED_ORIGINS` for the public portfolio origin.

## Deploy

Pushes to `main` automatically publish the site through `.github/workflows/pages.yml`. The repository Pages source must be **GitHub Actions**; the deployment run publishes the live URL in its summary.

If Pages is not enabled yet, the repository owner must enable it in **Settings → Pages** and select **GitHub Actions** as the build source. The raw LinkedIn export remains ignored by Git and is not published.