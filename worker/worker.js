/**
 * StatFinance Study Site — AI tutor proxy (Cloudflare Worker)
 *
 * Holds the Anthropic API key as a secret so it never appears in the site.
 * Deploy: paste this into a new Cloudflare Worker, then add a secret named
 * ANTHROPIC_API_KEY under Settings → Variables and Secrets.
 */

const MODEL = "claude-sonnet-5-5";
const MAX_TOKENS = 700;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function promptFor(body) {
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
  // explain
  return `You are a patient tutor for the course ${body.course || "Statistical Methods in Finance (36-466/666)"}. A student wants a concept explained more deeply.

${body.context ? "Context:\n" + body.context + "\n" : ""}
Request: ${body.concept}

Explain clearly in under 150 words, using intuition first and at most light math. End with a one-line memory hook.`;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (request.method !== "POST")
      return new Response("POST only", { status: 405, headers: CORS });
    if (!env.ANTHROPIC_API_KEY)
      return new Response("Worker is missing the ANTHROPIC_API_KEY secret", { status: 500, headers: CORS });

    let body;
    try { body = await request.json(); }
    catch { return new Response("Bad JSON", { status: 400, headers: CORS }); }

    const prompt = promptFor(body);
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!r.ok) {
      const t = await r.text();
      return new Response("Anthropic API error: " + t.slice(0, 300), { status: 502, headers: CORS });
    }
    const j = await r.json();
    const text = (j.content || []).map(c => c.text || "").join("");
    return new Response(JSON.stringify({ text }), {
      headers: { "content-type": "application/json", ...CORS },
    });
  },
};
