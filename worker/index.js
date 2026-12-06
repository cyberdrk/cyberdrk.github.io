// Gemini proxy for the dance coach tests.
// The API key lives in a Cloudflare Worker secret. It never reaches the browser,
// never enters the repository, and never appears in a built page.

const ALLOWED_ORIGINS = ["https://cyberdrk.github.io"];
const ALLOWED_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-3-flash-preview"];
const MAX_BODY_BYTES = 8000;

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.includes(origin);

    if (request.method === "OPTIONS") {
      return allowed
        ? new Response(null, { status: 204, headers: cors(origin) })
        : new Response("origin not allowed", { status: 403 });
    }
    if (!allowed)              return new Response("origin not allowed", { status: 403 });
    if (request.method !== "POST") return new Response("POST only", { status: 405, headers: cors(origin) });

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return json({ error: "body too large" }, 413, origin);
    }

    let req;
    try { req = JSON.parse(raw); }
    catch { return json({ error: "body is not JSON" }, 400, origin); }

    const model = String(req.model || "gemini-2.5-flash");
    if (!ALLOWED_MODELS.includes(model)) {
      return json({ error: "model not allowed", allowed: ALLOWED_MODELS }, 400, origin);
    }
    if (!req.contents) return json({ error: "contents missing" }, 400, origin);

    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: req.contents,
          generationConfig: req.generationConfig || { temperature: 0, responseMimeType: "application/json" }
        })
      }
    );

    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: { "Content-Type": "application/json", ...cors(origin) }
    });
  }
};

function json(obj, status, origin) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...cors(origin) }
  });
}
