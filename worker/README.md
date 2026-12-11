# Gemini proxy

Holds the Gemini API key so the public test page never sees it.

## Deploy with no terminal, about 6 minutes

Cloudflare's dashboard does all of this in a browser. Button labels shift between
redesigns, so each step says what you are looking for rather than only what it is called.

1. Sign in at dash.cloudflare.com. A free account is enough.
2. Find **Workers** in the left sidebar, then the button that creates a new Worker. Name it
   `dance-gemini-proxy` and deploy the starter it gives you. Deploying the placeholder
   first is normal, you replace the code next.
3. Open the Worker, find **Edit code**, select everything in the editor, delete it, and
   paste the whole contents of `index.js` from this folder. Save and deploy.
4. Go to the Worker's **Settings**, then the section for variables and secrets. Add one.
   Choose the **secret** type rather than plain text, so the value is encrypted and cannot
   be read back. Name it exactly `GEMINI_API_KEY` and paste the key as the value. Deploy
   again so the secret is picked up.
5. Copy the Worker's URL from the top of its page. It looks like
   `https://dance-gemini-proxy.<your-subdomain>.workers.dev`.
6. Paste that URL into the Worker URL field at https://cyberdrk.github.io/dance/ and run
   test 0a.

## Set the real spend ceiling, about 2 minutes

Do this once, in Google Cloud, on the key itself. The Worker cannot enforce it.

1. Open the key from AI Studio, or find it under APIs and Services, then Credentials.
2. Restrict the key to the Generative Language API only.
3. Set a daily request quota on that API.

An origin check is not an authentication control, because anything that is not a browser
can set an Origin header. If the Worker URL ever leaks, this quota is the only thing
between a stranger and your bill.

## Terminal alternative

If you ever want it: `npx wrangler login`, `npx wrangler secret put GEMINI_API_KEY`,
`npx wrangler deploy` from this folder. `wrangler.toml` is already here. The dashboard
route above produces the same Worker.

## What the code enforces

| Rule | Why |
|---|---|
| Origin must be `https://cyberdrk.github.io` | Another site cannot call it from a browser |
| POST only | No key use from a URL anyone can paste or log |
| Model must be on the allowlist | A caller cannot route to an expensive model |
| Body capped at 8000 bytes | Caps the input tokens one call can buy |
| Key read from `env.GEMINI_API_KEY` | Never in the repo, never in the page, never in a build log |

## What it does not enforce

Spend. See the Google Cloud steps above. That is the cap that holds.
