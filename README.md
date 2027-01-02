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

The floating portfolio guide calls the Python API for grounded answers and source links; if the API is offline, the browser searches the page. Retrieval combines BM25 ranking, section/title boosts, typo-tolerant matching, and profile notes split into searchable paragraphs. The same retriever feeds the MCP tool and LangGraph answer flow. The backend fetches `PORTFOLIO_URL` and falls back to the local `index.html` if the site is unavailable.

### Start locally on Windows

From the portfolio folder in PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r .\requirements-ai.txt
$env:AMIT_INFO_PATH = "$PWD\amitinfo.md"
$env:AI_PROVIDER = "auto"
.\.venv\Scripts\python.exe .\ai_assistant.py
```

Keep `amitinfo.md` beside `ai_assistant.py`; it is git-ignored. The final command starts the local site and API; open `http://127.0.0.1:8010` only when you want to test it locally. To stop the server, press **Ctrl+C** in that PowerShell window.

No API key is needed for local search. In automatic mode, the backend prefers an available Ollama chat model, then checks provider keys (OpenAI, Anthropic, Gemini, Cohere, Groq, OpenRouter, DeepSeek, Mistral, Together, Fireworks, NVIDIA, xAI, Perplexity, Cerebras, or Azure OpenAI), and otherwise uses extractive BM25 answers. For Ollama, start Ollama and install a chat model first; `OLLAMA_MODEL` can select an installed model. Set `AI_PROVIDER=offline` to force no-network retrieval. Provider keys belong only in the backend environment, never in the browser or repository. Provider mode sends profile text and retrieved excerpts to the selected provider, so keep `amitinfo.md` to public professional details.

GitHub Pages cannot host Python. For a public AI chat, host this API separately, set the widget's `data-api-url` to the hosted `/api/chat` endpoint, and configure `ALLOWED_ORIGINS` for the portfolio origin.

### Privacy-preserving analytics

The portfolio records daily page-view and internal section-click totals without a consent popup. It does not create visitor IDs or store IP addresses, exact visit times, individual click histories, referrers, or chat messages. The SQLite `daily_analytics` table contains only `day`, `event_type`, `target`, and `event_count`; rows older than 90 days are removed. The summary endpoint is public and returns aggregate counts only, so no dashboard login or admin token is required. Because the write endpoint is public, apply provider-side rate limits to `/api/analytics/event`; automated traffic can otherwise inflate the totals.

The aggregate dashboard is `analytics.html`. It loads from the same origin as the Python API; if the API is hosted separately, open `analytics.html?api=https://your-api-host`. GitHub Pages serves the HTML but cannot run the Python API, so displaying live counts requires the separately hosted API and a persistent private database path:

```powershell
$env:ANALYTICS_DB_PATH = "$env:LOCALAPPDATA\AmitPortfolio\portfolio_analytics.sqlite3"
```

The API creates the database directory automatically; the database file is git-ignored. On a hosted API, use a persistent private volume for `ANALYTICS_DB_PATH`, set `ALLOWED_ORIGINS` to the exact portfolio origin, and set the widget's `data-api-url` to the hosted `/api/chat` URL. The analytics event endpoint uses that API origin automatically. The application does not persist visitor IPs, but hosting providers may keep network/access logs; configure their retention separately.

## Deploy

Pushes to `main` automatically publish the site through `.github/workflows/pages.yml`. The Pages artifact is assembled from an explicit allowlist of `index.html`, its CSS/JavaScript, public image/logo assets, résumé, and certificates. It excludes Python source, tests, requirements, the analytics dashboard, and repository documentation. The repository itself remains public, so its source is still visible on GitHub. The repository Pages source must be **GitHub Actions**; the workflow checks for an existing Pages site and does not attempt to enable one using `GITHUB_TOKEN`. The deployment run publishes the live URL in its summary.

If Pages is not enabled yet, the repository owner must enable it in **Settings → Pages** and select **GitHub Actions** as the build source. The raw LinkedIn export remains ignored by Git and is not published.