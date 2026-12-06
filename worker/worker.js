/**
 * StatFinance Study Site — AI tutor proxy (Cloudflare Worker)
 *
 * Calls Google Gemini (free tier) by default. Set a secret named
 * GEMINI_API_KEY in the worker's own Settings -> Variables and Secrets.
 * Optional fallback: if GEMINI_API_KEY is absent but ANTHROPIC_API_KEY is
 * set, the worker calls Claude instead.
 */

const GEMINI_MODEL = "gemini-2.5-flash";
const CLAUDE_MODEL = "claude-sonnet-5-5";
const MAX_TOKENS = 700;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function promptFor(body) {
  if (body.prompt) return body.prompt;
  if (body.type === "grade") {
    return `You are a teaching assistant grading a practice final exam answer for the course ${body.course || "Statistical Methods in Finance (36-466/666)"}.

The exam section works like this: the student is shown a page of lecture notes and must explain, in their own words, what is going on. Grading rewards recognition and clear explanation of concepts, not memorized formulas or code.

NOTES EXCERPT (context): ${body.excerpt || "(not provided)"}

QUESTION: ${body.question}

MODEL ANSWER: ${body.modelAnswer}

WHAT THE GRADER LOOKS FOR: ${body.rubric || "(see model answer)"}

STUDENT'S ANSWER: ${body.student}

Grade the student's answer. Respond in exactly this format:
Score: X/10
What you got right: (1-2 sentences)
What's missing or wrong: (1-2 sentences; say "Nothing major" if solid)
One tip: (a single sentence to improve exam answers like this)
Keep it encouraging and under 120 words.`;
  }
  return `You are a patient tutor for the course ${body.course || "Statistical Methods in Finance (36-466/666)"}. A student wants a concept explained more deeply.

${body.context ? "Context:\n" + body.context + "\n" : ""}
Request: ${body.concept}

Explain clearly in under 150 words, using intuition first and at most light math. End with a one-line memory hook.`;
}

async function callGemini(key, prompt) {
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: MAX_TOKENS },
      }),
    }
  );
  if (r.status === 429) return { status: 429, text: "rate-limited" };
  if (!r.ok) return { status: 502, text: "Gemini API error: " + (await r.text()).slice(0, 300) };
  const j = await r.json();
  const text = (((j.candidates || [])[0] || {}).content || {}).parts?.map(p => p.text || "").join("") || "";
  return { status: 200, text };
}

async function callClaude(key, prompt) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (r.status === 429) return { status: 429, text: "rate-limited" };
  if (!r.ok) return { status: 502, text: "Anthropic API error: " + (await r.text()).slice(0, 300) };
  const j = await r.json();
  return { status: 200, text: (j.content || []).map(c => c.text || "").join("") };
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (request.method !== "POST")
      return new Response("POST only", { status: 405, headers: CORS });

    let body;
    try { body = await request.json(); }
    catch { return new Response("Bad JSON", { status: 400, headers: CORS }); }

    const prompt = promptFor(body);
    let out;
    if (env.GEMINI_API_KEY) out = await callGemini(env.GEMINI_API_KEY, prompt);
    else if (env.ANTHROPIC_API_KEY) out = await callClaude(env.ANTHROPIC_API_KEY, prompt);
    else return new Response("Worker is missing the GEMINI_API_KEY secret", { status: 500, headers: CORS });

    if (out.status === 429)
      return new Response("rate-limited", { status: 429, headers: CORS });
    if (out.status !== 200)
      return new Response(out.text, { status: out.status, headers: CORS });
    return new Response(JSON.stringify({ text: out.text }), {
      headers: { "content-type": "application/json", ...CORS },
    });
  },
};
