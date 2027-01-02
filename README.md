# Eclipse Client website

Static GitHub Pages site for the official Eclipse Client project, in English and German. Serve the repository root over HTTP for local development, for example `python3 -m http.server 4316 --bind 127.0.0.1`.

Routes include Home, News, Download, Changelog and Docs. News reads the generated `api/v1` subtree. The private Eclipse-Backend workflow owns that subtree. Never edit generated articles in both repositories. Stable release assets come from Eclipse-Releases. The site handles an empty API or an unavailable release and renders article Markdown using safe DOM elements.

Retain the existing GitHub Pages source. For branch-based Pages deployment, use `main` and the repository root. Serve with `.nojekyll` so static API and assets are copied verbatim.

Online administration preparation adds an `/admin/` link. Its exact destination remains unset in `admin/config.json` until the existing Cloudflare Worker origin is supplied. The route displays a configuration message rather than guessing an address. It holds no authentication or private backend data. Publishing these website changes requires explicit owner approval.
