# Gemini proxy

Holds the Gemini API key so the public test page never sees it.

## Deploy

```
cd worker
npx wrangler login
npx wrangler secret put GEMINI_API_KEY    # paste the key when prompted
npx wrangler deploy
```

Wrangler prints a URL like `https://dance-gemini-proxy.<subdomain>.workers.dev`.
Paste that into the Worker URL field at https://cyberdrk.github.io/dance/.

## What it enforces, in code

| Rule | Why |
|---|---|
| Origin must be `https://cyberdrk.github.io` | Another site cannot call it from a browser |
| POST only | No key use from a URL anyone can paste or log |
| Model must be on the allowlist | A caller cannot route to an expensive model |
| Body capped at 8000 bytes | Caps the input tokens one call can buy |
| Key read from `env.GEMINI_API_KEY` | Never in the repo, never in the page, never in a build log |

## What it does not enforce

There is no spend cap in the Worker. An origin check is not an authentication control,
because an origin header can be set by anything that is not a browser. Set the real
ceiling at Google: AI Studio, then the key, then restrict it to the Generative Language
API and set a daily quota. That is the only cap that holds when the Worker URL leaks.
