import { useCallback, useState } from 'react';
import { callGemini, getApiKey } from './gemini';
import { DEMO_AUDIT, DEMO_DRAFT, DEMO_FINAL, DEMO_STRATEGY } from './demoData';
import type { Audit, FinalPlan, LogEntry, PlanDraft, PipelineState, Strategy } from './types';

const initialStepStatus: PipelineState['stepStatus'] = { 0: 'idle', 1: 'idle', 2: 'idle', 3: 'idle' };

const INITIAL_STATE: PipelineState = {
  phase: 'idle',
  currentStep: -1,
  strategy: null,
  draft: null,
  audit: null,
  finalPlan: null,
  log: [],
  stepStatus: initialStepStatus,
  error: null,
  usingDemo: false,
};

export const SYSTEM_PROMPTS = {
  mastermind:
    'You are Mastermind, an expert event strategist. Break the user\'s event into clear phases, budget allocation percentages, and critical success rules. Return JSON: { strategySummary: string, phases: string[], budgetRules: string[] }.',
  workhorse:
    'You are Workhorse, an operations planner. Using Mastermind\'s strategy, create a concrete event plan. Return JSON: { schedule: [{ time: string, activity: string, owner: string }], budget: [{ category: string, amount: number, notes: string }], checklist: [{ phase: "Pre-Event" | "Event-Day", task: string, priority: "High" | "Medium" }] }.',
  devil:
    'You are Devil\'s Advocate, a ruthless event auditor. Check Workhorse\'s draft for: 1) Budget math exceeding total budget, 2) Unrealistic per-guest food/venue costs, 3) Schedule overlaps or zero buffer time, 4) Missing essential logistics. Return JSON: { approved: boolean, critiqueScore: number, issuesFound: [{ severity: "Critical" | "Warning", area: string, problem: string, fixInstruction: string }] }. critiqueScore is a realistic 0-100 quality score of the draft plan as-is (before any fixes): 20-45 when there is at least one Critical issue, 50-74 when only Warnings, and 85-100 only when approved is true.',
  revision:
    'You are Workhorse. Fix every issue flagged by Devil\'s Advocate in your previous draft and produce the final, verified plan in the exact same JSON schema plus { revisionSummary: string }.',
};

export interface RunOptions {
  userKey: string;
  eventType: string;
  dateWindow: string;
  budget: number;
  guests: number;
  constraints: string;
}

export function useAgentTrio() {
  const [state, setState] = useState<PipelineState>(INITIAL_STATE);

  const addLog = useCallback((agent: LogEntry['agent'], text: string) => {
    const entry: LogEntry = {
      id: Date.now() + Math.random(),
      agent,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setState((s) => ({ ...s, log: [...s.log, entry] }));
  }, []);

  const setStep = (idx: 0 | 1 | 2 | 3, status: PipelineState['stepStatus'][0]) =>
    setState((s) => ({ ...s, stepStatus: { ...s.stepStatus, [idx]: status } }));

  const reset = () => setState(INITIAL_STATE);

  const runInstantDemo = useCallback(() => {
    setState((s) => ({ ...INITIAL_STATE, phase: 'running' }));
    const timings: [number, 0 | 1 | 2 | 3, () => void][] = [
      [0, 0, () => {
        addLog('system', 'Instant Demo loaded — replaying a saved run of the trap event (200 guests, ₹6,000).');
      }],
      [400, 0, () => {
        addLog('Mastermind', 'Strategy ready: 5 phases defined, per-guest ceiling capped at ₹30.');
      }],
      [900, 0, () => setState((s) => ({ ...s, strategy: DEMO_STRATEGY, currentStep: 1 }))],
      [1100, 1, () => {
        addLog('Workhorse', 'Draft plan generated: 9 schedule slots, 5 budget lines, 9 checklist tasks.');
      }],
      [1600, 1, () => setState((s) => ({ ...s, draft: DEMO_DRAFT, currentStep: 2 }))],
      [1900, 2, () => {
        addLog('Devil', 'Audit running… scanning budget math, per-guest costs, schedule buffers, logistics.');
      }],
      [2400, 2, () => {
        addLog('Devil', 'REJECTED — 2 Critical + 2 Warning issues found. Draft over-committed by ₹7,200.');
      }],
      [2500, 2, () => setState((s) => ({ ...s, audit: DEMO_AUDIT, currentStep: 3 }))],
      [2900, 3, () => {
        addLog('Workhorse', 'Revision pass: rebuilding budget around a zero-cost venue and ₹15/head catering…');
      }],
      [3400, 3, () => {
        addLog('Workhorse', 'Final plan verified: total ₹6,000 of ₹6,000, all audit issues resolved.');
      }],
      [3800, 3, () =>
        setState((s) => ({ ...s, finalPlan: DEMO_FINAL, phase: 'complete', usingDemo: true })),
      ],
    ];
    timings.forEach(([delay, step, fn]) => {
      setTimeout(() => {
        fn();
        setStep(step, 'done');
      }, delay);
    });
  }, [addLog]);

  const runLive = useCallback(
    async (opts: RunOptions) => {
      let apiKey: string;
      try {
        apiKey = getApiKey(opts.userKey);
      } catch (e) {
        setState({ ...INITIAL_STATE, error: (e as Error).message });
        return;
      }

      setState({ ...INITIAL_STATE, phase: 'running' });
      const eventBrief = [
        `Event type: ${opts.eventType}`,
        `Date & time window: ${opts.dateWindow}`,
        `Total budget: ₹${opts.budget.toLocaleString('en-IN')} (INR)`,
        `Expected guests: ${opts.guests}`,
        `Special constraints: ${opts.constraints || 'none'}`,
      ].join('\n');

      try {
        // Step 1 — Mastermind
        setState((s) => ({ ...s, currentStep: 0, stepStatus: { ...s.stepStatus, 0: 'running' } }));
        addLog('system', `Pipeline launched for: ${opts.eventType} — ${opts.dateWindow}`);
        addLog('Mastermind', 'Decomposing event into phases, budget rules and success criteria…');
        const strategy = await callGemini<Strategy>(apiKey, SYSTEM_PROMPTS.mastermind, eventBrief);
        setState((s) => ({ ...s, strategy, currentStep: 1, stepStatus: { ...s.stepStatus, 0: 'done' } }));
        addLog('Mastermind', strategy.strategySummary || 'Strategy summary delivered.');

        // Step 2 — Workhorse
        setState((s) => ({ ...s, stepStatus: { ...s.stepStatus, 1: 'running' } }));
        addLog('Workhorse', 'Building concrete schedule, budget split and checklist from the strategy…');
        const draft = await callGemini<PlanDraft>(
          apiKey,
          SYSTEM_PROMPTS.workhorse,
          `${eventBrief}\n\nMastermind's strategy:\n${JSON.stringify(strategy)}\n\nBudget amounts must be numbers in INR. Keep the plan realistic for ${opts.guests} guests and ₹${opts.budget}.`,
        );
        setState((s) => ({ ...s, draft, currentStep: 2, stepStatus: { ...s.stepStatus, 1: 'done' } }));
        addLog('Workhorse', `Draft ready: ${draft.schedule?.length ?? 0} schedule slots, ${draft.budget?.length ?? 0} budget lines, ${draft.checklist?.length ?? 0} tasks.`);

        // Step 3 — Devil's Advocate
        setState((s) => ({ ...s, stepStatus: { ...s.stepStatus, 2: 'running' } }));
        addLog('Devil', 'Auditing draft: budget math, per-guest costs, schedule buffers, missing logistics…');
        const audit = await callGemini<Audit>(
          apiKey,
          SYSTEM_PROMPTS.devil,
          `Event brief:\n${eventBrief}\n\nTotal budget: ₹${opts.budget}. Guests: ${opts.guests}.\n\nWorkhorse's draft plan:\n${JSON.stringify(draft)}`,
        );
        const issueCount = audit.issuesFound?.length ?? 0;
        setState((s) => ({ ...s, audit, currentStep: 3, stepStatus: { ...s.stepStatus, 2: 'done' } }));
        addLog('Devil', issueCount === 0 ? 'Draft approved with zero issues. Critique score high.' : `Audit complete: ${issueCount} issue(s) found — ${audit.issuesFound.filter((i) => i.severity === 'Critical').length} critical. ${audit.approved ? 'Conditionally approved.' : 'Revision required.'}`);

        // Step 4 — Workhorse Revision
        setState((s) => ({ ...s, stepStatus: { ...s.stepStatus, 3: 'running' } }));
        addLog('Workhorse', 'Applying fixes for every flagged issue…');
        const finalPlan = await callGemini<FinalPlan>(
          apiKey,
          SYSTEM_PROMPTS.revision,
          `Event brief:\n${eventBrief}\n\nYour previous draft:\n${JSON.stringify(draft)}\n\nDevil's Advocate audit results:\n${JSON.stringify(audit)}\n\nProduce the corrected final plan with revisionSummary.`,
        );
        setState((s) => ({ ...s, finalPlan, phase: 'complete', stepStatus: { ...s.stepStatus, 3: 'done' }, usingDemo: false }));
        addLog('Workhorse', finalPlan.revisionSummary || 'Final verified plan delivered.');
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error during pipeline run.';
        setState((s) => ({
          ...s,
          phase: 'idle',
          error: msg,
          stepStatus: { ...s.stepStatus, 0: s.strategy ? 'done' : s.stepStatus[0] },
        }));
        addLog('system', `Pipeline halted: ${msg}`);
      }
    },
    [addLog],
  );

  return { state, runLive, runInstantDemo, reset };
}
