# Website architecture

Each route is a static HTML entry point using the shared site and theme modules. The browser reads the API snapshot at the same origin. The Markdown renderer creates text and explicitly allowed DOM elements. GitHub's public Releases endpoint supplies optional installer discovery. The private content repository publishes the API subtree without modifying site files.

The proposed `/admin/` route is a static redirect only. Cloudflare Workers must host and authorize the administration interface; no GitHub credentials or session handling belongs on Pages. The production destination is currently blocked on the owner's existing Worker URL.
