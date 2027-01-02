# Eclipse Client website

Static GitHub Pages site for the official Eclipse Client project, in English and German. Serve the repository root over HTTP for local development, for example `python3 -m http.server 4316 --bind 127.0.0.1`.

Routes include Home, News, Download, Changelog and Docs. News reads the generated `api/v1` subtree. The private Eclipse-Backend workflow owns that subtree. Never edit generated articles in both repositories. Stable release assets come from Eclipse-Releases. The site handles an empty API or an unavailable release and renders article Markdown using safe DOM elements.

Retain the existing GitHub Pages source. For branch-based Pages deployment, use `main` and the repository root. Serve with `.nojekyll` so static API and assets are copied verbatim.

The Administration link opens `/admin/`, which redirects to the verified Worker at `https://eclipse-admin.johannes-knoblich.workers.dev`. Authentication, private content and GitHub operations remain entirely on that Worker. The Pages route contains only the public destination and handles unavailable or invalid configuration without redirecting. Run `node --test scripts/admin-redirect.test.mjs` to check this boundary. Publish redirect changes only after the Worker's gated production health checks pass.
