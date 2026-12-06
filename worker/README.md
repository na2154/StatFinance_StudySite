# AI tutor proxy

Cloudflare Worker that holds the Gemini API key for the shared tutor.
Full setup instructions live outside this repo (ask the site owner).
Short version: create a Worker, paste `worker.js`, add a secret named
`GEMINI_API_KEY` in the worker's own Settings → Variables and Secrets
(key from https://aistudio.google.com/apikey), deploy, and paste the
worker URL into the site's AI Tutor Setup page.
