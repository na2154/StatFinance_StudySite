# StatFinance Final Study Site — 36-466/666

Interactive study site for the Statistical Methods in Finance final
(Friday Dec 11, 2026, 8:30–11:30 AM, Margaret Morrison 103).

**Live site:** https://na2154.github.io/StatFinance_StudySite/

## What's inside

- **7 practice exams** — 1 easy, 2 medium, 4 at true exam level — each with
  both sections of the real final: Section 1 (multiple choice, Parts 12–15)
  and Section 2 (free-response note-reading sets, Parts 1–11). Optional timer.
- **MC Drill** — 204 multiple-choice questions on Parts 12–15 with instant
  feedback and explanations.
- **Free Response Drill** — 62 note-excerpt sets in the exact style of the
  released sample questions, with model answers and grading rubrics.
- **Part Notes** — simplified, highlighted notes for all 15 Parts, each linking
  to the professor's full PDF (in `pdfs/`).
- **One-Pager** — printable cram sheet (Ctrl/Cmd-P).
- **Flashcards** — 56 cards rated Got it / Almost there / Review again.
- **Progress tracking** — every MC question and flashcard you see is recorded (right/wrong history, ratings); the Dashboard shows total completed, and you can **export/import** the data as a JSON file to move between devices.
- **AI tutor** — Gemini-powered grading of free-response answers and concept
  explanations, via a Cloudflare Worker proxy (see `worker/README.md`).

Everything is a single static `index.html`; progress is stored in your browser
(localStorage).
