# Website architecture

Each route is a static HTML entry point using the shared site and theme modules. The browser reads the API snapshot at the same origin. The Markdown renderer creates text and explicitly allowed DOM elements. GitHub's public Releases endpoint supplies optional installer discovery. The private content repository publishes the API subtree without modifying site files.

The `/admin/` route is a static redirect to the configured HTTPS origin at `https://eclipse-admin.johannes-knoblich.workers.dev`. Cloudflare Workers hosts and authorizes the administration interface; no private content, GitHub credentials or session handling belongs on Pages. Invalid or unavailable destination configuration displays a status message. The backend deployment verifies the public login page, private-route authorization and origin rejection before this redirect is published.
