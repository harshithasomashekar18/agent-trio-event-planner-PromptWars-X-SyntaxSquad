import { useEffect, useRef } from 'react';
import { Brain, Hammer, Flame, ScrollText, CheckCircle2, Loader2, CircleDashed, AlertTriangle, BadgeCheck } from 'lucide-react';
import type { Audit, LogEntry, PipelineState, Strategy } from '../lib/types';

const AGENTS = [
  {
    idx: 0 as const,
    name: 'Mastermind',
    role: 'Task Decomposer',
    icon: Brain,
    color: 'indigo',
    badge: 'bg-indigo-400/15 text-indigo-300 border-indigo-400/30',
    ring: 'ring-indigo-400/40',
  },
  {
    idx: 1 as const,
    name: 'Workhorse',
    role: 'Plan Executor',
    icon: Hammer,
    color: 'emerald',
    badge: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30',
    ring: 'ring-emerald-400/40',
  },
  {
    idx: 2 as const,
    name: "Devil's Advocate",
    role: 'Strict Auditor',
    icon: Flame,
    color: 'rose',
    badge: 'bg-rose-400/15 text-rose-300 border-rose-400/30',
    ring: 'ring-rose-400/40',
  },
  {
    idx: 3 as const,
    name: 'Workhorse',
    role: 'Fix Loop',
    icon: Hammer,
    color: 'emerald',
    badge: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30',
    ring: 'ring-emerald-400/40',
  },
];

const LOG_STYLES: Record<LogEntry['agent'], string> = {
  Mastermind: 'text-indigo-300 border-indigo-400/30 bg-indigo-400/5',
  Workhorse: 'text-emerald-300 border-emerald-400/30 bg-emerald-400/5',
  Devil: 'text-rose-300 border-rose-400/30 bg-rose-400/5',
  system: 'text-slate-400 border-white/10 bg-white/5',
};

const LOG_LABELS: Record<LogEntry['agent'], string> = {
  Mastermind: 'MASTERMIND',
  Workhorse: 'WORKHORSE',
  Devil: "DEVIL'S ADVOCATE",
  system: 'WAR ROOM',
};

interface Props {
  state: PipelineState;
  strategy: Strategy | null;
  audit: Audit | null;
  revisedScore: number | null;
}

function StepIcon({ status }: { status: PipelineState['stepStatus'][0] }) {
  if (status === 'running') return <Loader2 className="h-4 w-4 animate-spin" />;
  if (status === 'done') return <CheckCircle2 className="h-4 w-4" />;
  return <CircleDashed className="h-4 w-4" />;
}

export default function WarRoom({ state, strategy, audit, revisedScore }: Props) {
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [state.log.length]);

  const started = state.phase !== 'idle';

  return (
    <section className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
            <ScrollText className="h-4.5 w-4.5 h-[18px] w-[18px] text-slate-200" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Agent War Room</h2>
            <p className="text-sm text-slate-400">Live execution pipeline — 4 steps, 3 agents</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AGENTS.map((a) => {
            const status = started ? state.stepStatus[a.idx] : 'idle';
            const isCurrent = state.currentStep === a.idx && state.phase === 'running';
            return (
              <div
                key={`${a.name}-${a.idx}`}
                className={`rounded-xl border p-4 transition-all duration-500 ${
                  status === 'done'
                    ? 'border-white/20 bg-white/[0.07]'
                    : status === 'running'
                      ? `border-white/20 bg-white/[0.07] ring-2 ${a.ring} animate-pulseRing`
                      : 'border-white/5 bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${a.badge}`}>
                    <a.icon className="h-3 w-3" />
                    {a.name}
                  </span>
                  <span className={status === 'done' ? 'text-emerald-400' : status === 'running' ? 'animate-pulse text-white' : 'text-slate-600'}>
                    <StepIcon status={status} />
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-medium text-slate-300">
                  Step {a.idx + 1} · {a.role}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  {status === 'done' ? 'Completed' : status === 'running' ? 'Working now…' : 'Waiting'}
                </p>
              </div>
            );
          })}
        </div>

        <div
          ref={logRef}
          className="mt-5 h-44 overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-xs leading-relaxed"
        >
          {state.log.length === 0 ? (
            <p className="text-slate-600">War room log will stream here once agents are launched…</p>
          ) : (
            state.log.map((entry) => (
              <div key={entry.id} className={`mb-2 rounded-lg border px-3 py-2 animate-fadeInUp ${LOG_STYLES[entry.agent]}`}>
                <span className="mr-2 font-semibold">{LOG_LABELS[entry.agent]}</span>
                <span className="mr-2 text-slate-500">{entry.timestamp}</span>
                <span className="text-slate-200">{entry.text}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {state.error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-400/40 bg-rose-400/10 p-4 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Pipeline halted</p>
            <p className="mt-1 text-rose-300/90">{state.error}</p>
          </div>
        </div>
      )}

      {strategy && (
        <div className="glass-card rounded-2xl border-l-4 border-l-indigo-400/60 p-6 animate-fadeInUp">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
            <Brain className="h-3 w-3" /> Mastermind's Breakdown
          </span>
          <p className="mt-3 text-sm leading-relaxed text-slate-200">{strategy.strategySummary}</p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Phases</h4>
              <ul className="mt-2 space-y-2">
                {(strategy.phases ?? []).map((p, i) => (
                  <li key={i} className="flex gap-2.5 text-sm text-slate-300">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-400/15 text-[10px] font-bold text-indigo-300">
                      {i + 1}
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Budget Rules</h4>
              <ul className="mt-2 space-y-2">
                {(strategy.budgetRules ?? []).map((r, i) => (
                  <li key={i} className="flex gap-2.5 text-sm text-slate-300">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {audit && (
        <div className="glass-card overflow-hidden rounded-2xl border-l-4 border-l-rose-400/60 p-6 animate-fadeInUp">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
              <Flame className="h-3 w-3 shrink-0" /> Devil's Advocate Audit Report
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Initial Draft Score</p>
                <p className={`font-display text-xl font-bold ${audit.critiqueScore >= 70 ? 'text-emerald-400' : audit.critiqueScore >= 45 ? 'text-amber-400' : 'text-rose-400'}`}>
                  {audit.critiqueScore}/100
                </p>
              </div>
              {revisedScore !== null && (
                <div className="flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-400/15 px-3 py-2">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-300" />
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-emerald-400/80">Verified After Revision</p>
                    <p className="font-display text-xl font-bold leading-tight text-emerald-300">{revisedScore}/100</p>
                  </div>
                </div>
              )}
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  audit.approved ? 'bg-emerald-400/15 text-emerald-300' : 'bg-rose-400/15 text-rose-300'
                }`}
              >
                {audit.approved ? 'APPROVED' : 'REJECTED — REVISION REQUIRED'}
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {(audit.issuesFound ?? []).length === 0 && (
              <p className="break-words rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm leading-relaxed text-emerald-300">
                No issues found — the draft plan passed the ruthless audit on the first pass.
              </p>
            )}
            {(audit.issuesFound ?? []).map((issue, i) => (
              <div
                key={i}
                className={`min-w-0 break-words rounded-xl border p-4 ${
                  issue.severity === 'Critical' ? 'border-rose-400/30 bg-rose-400/[0.06]' : 'border-amber-400/30 bg-amber-400/[0.06]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      issue.severity === 'Critical' ? 'bg-rose-400/20 text-rose-300' : 'bg-amber-400/20 text-amber-300'
                    }`}
                  >
                    {issue.severity}
                  </span>
                  <span className="break-words text-xs font-semibold text-slate-300">{issue.area}</span>
                </div>
                <p className="mt-2 break-words text-sm leading-relaxed text-slate-200">
                  <span className="font-semibold text-rose-300">Caught:</span> {issue.problem}
                </p>
                <p className="mt-2 break-words text-sm leading-relaxed text-slate-300">
                  <span className="font-semibold text-emerald-400">Fix:</span> {issue.fixInstruction}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
