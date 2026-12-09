# Project memory

## Product intent & audience

- **AgentTrio — AI Event Planner**: multi-agent event planning app showcasing a sequential AI pipeline (Mastermind → Workhorse → Devil's Advocate → Workhorse revision loop), ending in a verified event plan (schedule, budget, checklist).
- Audience includes judges/evaluators who must be able to try the app instantly without an API key ("Run Instant Demo" with rich pre-saved trap data).

## Brand personality & voice

- Dark, sleek "war room" tone: agents have names, colored badges, dramatic audit narrative (e.g., budget overshoot caught by auditor).
- UI copy is polished and demo-friendly; errors surface clearly rather than silently.

## Visual design & UX direction

- Dark glassy dashboard theme; Google Fonts via index.html; Tailwind utility styling; Lucide icons only.
- Agent color coding: Mastermind = indigo, Workhorse = emerald, Devil's Advocate = rose/amber.
- Layout: Event Brief input panel; Agent War Room (step status cards, timestamped live log, strategy breakdown, audit report card with severity badges and critique score); Final Verified Plan in tabs (schedule timeline, budget split cards with progress bars + "Budget Verified" badge, interactive checklist grouped Pre-Event/Event-Day with priorities).
- Interactions: animated pipeline rings while agents run; buttons for "Load Sample Trap Event", "Launch Agent Trio", "Download Verified Plan (.md)"; API Key Settings modal (top right) with key-status dot.
- Fully responsive, mobile → desktop.

## Decisions, constraints & rationale

- Stack: Vite + React + Tailwind + lucide-react; no extra UI/icon packages (per `.bolt/prompt`); `@/` path alias for imports.
- Gemini calls via plain `fetch` with `responseMimeType: "application/json"`; safe JSON parser strips markdown fences.
- Model fallback chain (user-requested): primary `gemini-3.5-flash-lite`; on 404/unavailable (also 429/503) retry with `gemini-2.5-flash-lite`, then `gemini-2.5-flash`. Other errors (e.g., invalid key) fail immediately with a clear message. `.env` untouched.
- API key read from `import.meta.env.VITE_GEMINI_API_KEY` with fallback to user-pasted key stored client-side.
- Entire app is client-side state (no persistence/backend) — appropriate for a judged demo.
- Demo dataset is a "trap" event (200 guests, ₹6,000 hackathon) with intentional flaws (₹7,200 budget overshoot, schedule issues) the auditor catches and revision fixes to exactly ₹6,000 — demonstrates the full loop without an API key.
- Markdown export includes schedule, budget, checklist, audit log, and war-room transcript.

## Open questions & assumptions

- API key persistence mechanism (localStorage vs session-only) not yet specified by user.
- Retry UX if the entire fallback chain fails mid-pipeline is undefined (errors currently show in the War Room).
- Assumed no data persistence is needed; confirmed only if user later asks to save plans.
- Custom event type input handling beyond the dropdown is implemented but validation rules are loose.
- `gemini-3.5-flash-lite` availability/behavior unverified — fallback chain exists as a safety net; confirm primary model works on first live run.