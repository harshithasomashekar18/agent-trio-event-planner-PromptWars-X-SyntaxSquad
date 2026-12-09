# AgentTrio — Multi-Agent AI Event Planner

**Built for PromptWars x Syntax Squad (Hack2skill)**  
- **Live Deployed App:** https://agent-trio-event-planner-prompt-war.vercel.app/
- **GitHub Repository:** https://github.com/harshithasomashekar18/agent-trio-event-planner-PromptWars-X-SyntaxSquad 

---

## 1. Overview & Problem Statement
Planning an event requires balancing competing constraints—guest count, venue logistics, catering costs, and buffer times. Single-prompt AI generators often produce hallucinated budgets (e.g., allocating ₹13/person for catering) or back-to-back schedules with zero transition buffers.

**AgentTrio** solves this by orchestrating **three specialized AI agents** in a visible, self-correcting 4-step pipeline (**The Agent War Room**) that decomposes tasks, executes plans, audits for real-world flaws, and revises the output before delivery.

---

## 2. Multi-Agent Architecture (4-Step Loop)

```text
[User Event Brief] 
       │
       ▼
1. MASTERMIND (Task Decomposer) ──► Breaks event into phases, budget rules & success criteria
       │
       ▼
2. WORKHORSE (Plan Executor)    ──► Generates initial Schedule, Budget Split & Checklist
       │
       ▼
3. DEVIL'S ADVOCATE (Auditor)   ──► Audits math, per-guest costs, time overlaps & missing logistics
       │
       ▼
4. WORKHORSE (Fix Loop)         ──► Resolves every flagged issue & delivers Budget-Verified Plan
```

### Key Features
- **Live Agent War Room:** Real-time execution logs, step-by-step status badges, and a **Before vs. After Critique Score** showing how the plan improved after revision.
- **Built-in "Trap Event" Stress Test:** One-click test (`200 guests` on a `₹6,000` budget) demonstrating how **Devil's Advocate** catches unrealistic per-guest costs and schedule bottlenecks.
- **Interactive Verified Dashboard:**
  - **Schedule Tab:** Chronological timeline with clear owner assignments.
  - **Budget Split Tab:** Visual spend distribution bars, per-guest cost calculation, and automated math verification (`Total Allocated <= Total Budget`).
  - **Checklist Tab:** Interactive Pre-Event and Event-Day action items with priority tags.
- **Zero-Friction Evaluator Access:** Pre-configured live Gemini API support, custom **API Key Settings** modal (BYOK), **Instant Offline Demo** mode, and one-click **Markdown (`.md`) Plan Export**.

---

## 3. Documented System Prompts (Prompt Engineering)

All agents enforce strict JSON schemas (`responseMimeType: "application/json"`) with automatic model fallback (`gemini-3.5-flash-lite` → `gemini-2.5-flash-lite` → `gemini-2.5-flash`).

### Agent 1: Mastermind (Task Decomposer)
```text
You are Mastermind, an expert event strategist. Break the user's event into clear phases, budget allocation percentages, and critical success rules. 
Return strict JSON: 
{ 
  "strategySummary": "string", 
  "phases": ["string"], 
  "budgetRules": ["string"] 
}
```

### Agent 2: Workhorse (Plan Executor)
```text
You are Workhorse, an operations planner. Using Mastermind's strategy, create a concrete event plan tailored to the user's exact budget, guest count, and constraints.
Return strict JSON: 
{ 
  "schedule": [{ "time": "string", "activity": "string", "owner": "string" }], 
  "budget": [{ "category": "string", "amount": number, "notes": "string" }], 
  "checklist": [{ "phase": "Pre-Event | Event-Day", "task": "string", "priority": "High | Medium" }] 
}
```

### Agent 3: Devil's Advocate (Strict Auditor)
```text
You are Devil's Advocate, a ruthless event auditor. Critically audit Workhorse's draft for:
1) Budget math exceeding total budget,
2) Unrealistic per-guest food, venue, or equipment costs,
3) Schedule overlaps or zero buffer time,
4) Missing essential logistics (power, weather, crowd flow, waste management).

Assign a realistic critiqueScore (0-100): 20-45 if Critical issues exist, 50-74 for Warnings only, and 85-100 only when approved is true.
Return strict JSON: 
{ 
  "approved": boolean, 
  "critiqueScore": number, 
  "issuesFound": [{ "severity": "Critical | Warning", "area": "string", "problem": "string", "fixInstruction": "string" }] 
}
```

### Agent 4: Workhorse Revision (Self-Correction Fix Loop)
```text
You are Workhorse. Fix every issue flagged by Devil's Advocate in your previous draft while strictly respecting the user's total budget constraint. Produce the final, verified plan in the exact same JSON schema plus:
{ 
  "revisionSummary": "string" 
}
```

---

## 4. Tech Stack & How to Run Locally
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **AI Engine:** Google Gemini API (`gemini-3.5-flash-lite` with automatic fallback chain)
- **Deployment:** Vercel

### Local Setup
```bash
git clone https://github.com
cd agent-trio-event-planner-PromptWars-X-SyntaxSquad
npm install
```
Create a `.env` file in the root directory:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```
Start the development server:
```bash
npm run dev
```

---

## 5. Hackathon Compliance Checklist
- Created and built entirely during the official PromptWars x Syntax Squad event window.
- Public repository on a single `main` branch (`< 10 MB`).
- Zero API keys or secrets committed (`.env` excluded via `.gitignore`).
