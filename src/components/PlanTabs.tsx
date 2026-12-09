import { useState } from 'react';
import { CalendarClock, PieChart, ListChecks, BadgeCheck, CheckCircle2, Circle } from 'lucide-react';
import type { FinalPlan } from '../lib/types';

interface Props {
  plan: FinalPlan;
  totalBudget: number;
  guests: number;
}

const PRIORITY_STYLES: Record<string, string> = {
  High: 'bg-rose-400/15 text-rose-300 border-rose-400/30',
  Medium: 'bg-sky-400/15 text-sky-300 border-sky-400/30',
};

const BAR_COLORS = ['bg-emerald-400', 'bg-teal-400', 'bg-sky-400', 'bg-amber-400', 'bg-indigo-400', 'bg-rose-400'];

const fmtINR = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export default function PlanTabs({ plan, totalBudget, guests }: Props) {
  const [tab, setTab] = useState<'schedule' | 'budget' | 'checklist'>('schedule');
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const budget = plan.budget ?? [];
  const totalSpent = budget.reduce((s, b) => s + (Number(b.amount) || 0), 0);
  const withinBudget = totalSpent <= totalBudget;
  const perGuest = guests > 0 ? totalSpent / guests : 0;
  const toggle = (task: string) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(task)) next.delete(task);
      else next.add(task);
      return next;
    });

  const tabs = [
    { id: 'schedule' as const, label: 'Schedule', icon: CalendarClock },
    { id: 'budget' as const, label: 'Budget Split', icon: PieChart },
    { id: 'checklist' as const, label: 'Checklist', icon: ListChecks },
  ];

  const preEvent = (plan.checklist ?? []).filter((c) => c.phase === 'Pre-Event');
  const eventDay = (plan.checklist ?? []).filter((c) => c.phase === 'Event-Day');

  return (
    <section className="glass-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Final Verified Plan</h2>
          <p className="mt-1 text-sm text-slate-400">{plan.revisionSummary}</p>
        </div>
        {withinBudget && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3 py-1.5 text-xs font-bold text-emerald-300">
            <BadgeCheck className="h-4 w-4" /> Budget Verified
          </span>
        )}
      </div>

      <div className="mt-5 flex gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition ${
              tab === t.id ? 'bg-emerald-400/15 text-emerald-300 shadow-sm' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'schedule' && (
        <div className="mt-6 animate-fadeInUp">
          <div className="relative space-y-0 border-l-2 border-white/10 pl-6">
            {(plan.schedule ?? []).map((item, i) => (
              <div key={i} className="relative pb-6 last:pb-0">
                <span className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full border-2 border-emerald-400 bg-slate-950" />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-emerald-400/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">{item.time}</span>
                  <span className="text-sm font-medium text-slate-100">{item.activity}</span>
                </div>
                <p className="mt-1 pl-1 text-xs text-slate-400">Owner: {item.owner}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'budget' && (
        <div className="mt-6 animate-fadeInUp">
          <div className="grid gap-4 sm:grid-cols-2">
            {budget.map((b, i) => {
              const pct = totalSpent > 0 ? Math.min(100, ((Number(b.amount) || 0) / totalSpent) * 100) : 0;
              return (
                <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-white">{b.category}</h4>
                    <span className="font-display text-sm font-bold text-emerald-300">{fmtINR(Number(b.amount) || 0)}</span>
                  </div>
                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${BAR_COLORS[i % BAR_COLORS.length]} transition-all duration-700`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span>{pct.toFixed(1)}% of spend</span>
                    {guests > 0 && <span>{fmtINR((Number(b.amount) || 0) / guests)} / guest</span>}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{b.notes}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/[0.07] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">Total Allocated</p>
                <p className="font-display text-2xl font-bold text-white">{fmtINR(totalSpent)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">Per-Guest Cost</p>
                <p className="font-display text-2xl font-bold text-white">{fmtINR(perGuest)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">Total Budget</p>
                <p className="font-display text-2xl font-bold text-emerald-300">{fmtINR(totalBudget)}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                  withinBudget ? 'bg-emerald-400/15 text-emerald-300' : 'bg-rose-400/15 text-rose-300'
                }`}
              >
                <BadgeCheck className="h-4 w-4" />
                {withinBudget ? 'Budget Verified' : `Over by ${fmtINR(totalSpent - totalBudget)}`}
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'checklist' && (
        <div className="mt-6 animate-fadeInUp grid gap-6 md:grid-cols-2">
          {(
            [
              ['Pre-Event', preEvent],
              ['Event-Day', eventDay],
            ] as const
          ).map(([label, items]) => (
            <div key={label}>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {label} <span className="text-slate-600">({items.filter((t) => checked.has(t.task)).length}/{items.length} done)</span>
              </h4>
              <div className="mt-2.5 space-y-2">
                {items.map((task, i) => {
                  const done = checked.has(task.task);
                  return (
                    <button
                      key={i}
                      onClick={() => toggle(task.task)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                        done ? 'border-emerald-400/30 bg-emerald-400/[0.06]' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                      )}
                      <span className={`flex-1 text-sm ${done ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.task}</span>
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.Medium}`}>
                        {task.priority}
                      </span>
                    </button>
                  );
                })}
                {items.length === 0 && <p className="text-sm text-slate-500">No tasks in this phase.</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
