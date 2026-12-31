# Eclipse Client website

A static, English and German foundation for the planned official website at https://minecrafteclipseclient.github.io. It displays public article lists and individual articles without account authentication. GitHub Pages deployment has not been enabled by this change.

Serve the repository root with a local static HTTP server. The bundled news feed is empty. Set the endpoint in config.js to the HTTPS Eclipse Backend news endpoint once deployed, and allow this website origin on the backend. A static export of the same feed may be placed in news.json instead.

The full-article URL is /?article=ARTICLE_ID. Provide that URL in the backend article model when the website is ready. Feed content is rendered as text. Use GitHub Pages for these static files and a separate host for the Fastify API and its optional PostgreSQL database.
