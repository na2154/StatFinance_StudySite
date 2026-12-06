# AI tutor proxy — deploy steps (~5 minutes)

The site's "AI-grade my answer" and "Explain this concept" buttons call Claude
through this tiny Cloudflare Worker. The Worker holds your Anthropic API key as
a secret, so the key never appears in the public site.

## Deploy

1. Create a free account at https://dash.cloudflare.com (no credit card needed
   for the free Workers tier).
2. In the dashboard: **Workers & Pages → Create → Worker**. Give it a name like
   `statfinance-tutor` and click **Deploy** (the hello-world is fine for now).
3. Click **Edit code**, delete the starter code, paste in the entire contents
   of `worker.js` from this folder, and click **Deploy**.
4. Go to the Worker's **Settings → Variables and Secrets → Add**:
   - Type: **Secret**
   - Name: `ANTHROPIC_API_KEY`
   - Value: an API key from https://console.anthropic.com → API Keys
   Save (and redeploy if prompted).
5. Copy the Worker URL (looks like `https://statfinance-tutor.YOURNAME.workers.dev`).

## Connect the site

Open the study site → **AI Tutor Setup** in the sidebar → paste the Worker URL
→ **Save**, then **Test connection**. Classmates paste the same URL once; it is
stored only in each person's browser.

## Notes

- The Worker uses `claude-sonnet-5-5` with a 700-token cap per request, so
  grading costs are small. You can change the model at the top of `worker.js`.
- Anyone with the URL can use your key through this Worker. If usage worries
  you, Cloudflare lets you add rate limiting, or just rotate the key after the
  exam on Dec 11.
