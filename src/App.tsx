import { useState } from 'react';
import {
  KeyRound,
  Sparkles,
  Download,
  Users,
  Wallet,
  CalendarRange,
  Ticket,
  RotateCcw,
  Bookmark,
  BellRing,
  Trash2,
  FolderCheck,
} from 'lucide-react';
import ApiKeyModal from './components/ApiKeyModal';
import EventInputPanel from './components/EventInputPanel';
import WarRoom from './components/WarRoom';
import PlanTabs from './components/PlanTabs';
import { useAgentTrio } from './lib/useAgentTrio';
import { hasEnvKey } from './lib/gemini';
import { SAMPLE_TRAP_EVENT } from './lib/demoData';
import { buildMarkdown, downloadMarkdown } from './lib/exportMd';
import {
  SavedEventRecord,
  getSavedEvents,
  saveEventRecord,
  deleteSavedEvent,
  downloadCalendarIcs,
} from './lib/eventStorage';

const statCard = (icon: React.ReactNode, label: string, value: string) => ({ icon, label, value });

function App() {
  const [userKey, setUserKey] = useState('');
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [savedEvents, setSavedEvents] = useState<SavedEventRecord[]>(() => getSavedEvents());
  const [justSaved, setJustSaved] = useState(false);
  const [form, setForm] = useState({
    eventType: 'College Tech Fest',
    customType: '',
    dateWindow: 'Dec 15, 2026 | 10:00 AM – 5:00 PM',
    budget: '25000',
    guests: '150',
    constraints: '',
  });

  const { state, runLive, runInstantDemo, reset } = useAgentTrio();
  const running = state.phase === 'running';
  const plan = state.finalPlan;
  const hasResults = state.phase !== 'idle' || state.log.length > 0;

  const handleReset = () => {
    reset();
    setJustSaved(false);
    setForm({
      eventType: 'College Tech Fest',
      customType: '',
      dateWindow: 'Dec 15, 2026 | 10:00 AM – 5:00 PM',
      budget: '25000',
      guests: '150',
      constraints: '',
    });
  };

  const displayType = form.eventType === 'Custom' && form.customType ? form.customType : form.eventType;

  const handleLaunch = () => {
    setJustSaved(false);
    runLive({
      userKey,
      eventType: displayType,
      dateWindow: form.dateWindow,
      budget: Number(form.budget) || 0,
      guests: Number(form.guests) || 0,
      constraints: form.constraints,
    });
  };

  const handleLoadTrap = () =>
    setForm({
      ...form,
      eventType: 'Hackathon',
      customType: '',
      dateWindow: SAMPLE_TRAP_EVENT.dateWindow,
      budget: String(SAMPLE_TRAP_EVENT.budget),
      guests: String(SAMPLE_TRAP_EVENT.guests),
      constraints: SAMPLE_TRAP_EVENT.constraints,
    });

  const applyPreset = (type: string, budget: string, guests: string, constraints: string) =>
    setForm({
      eventType: type,
      customType: '',
      dateWindow: 'Dec 15, 2026 | 10:00 AM – 5:00 PM',
      budget,
      guests,
      constraints,
    });

  const handleInstantDemo = () => {
    setJustSaved(false);
    setForm({
      eventType: SAMPLE_TRAP_EVENT.eventType,
      customType: '',
      dateWindow: SAMPLE_TRAP_EVENT.dateWindow,
      budget: String(SAMPLE_TRAP_EVENT.budget),
      guests: String(SAMPLE_TRAP_EVENT.guests),
      constraints: SAMPLE_TRAP_EVENT.constraints,
    });
    runInstantDemo();
  };

  const handleSavePlan = () => {
    if (!plan) return;
    const updated = saveEventRecord({
      eventType: displayType,
      dateWindow: form.dateWindow,
      budget: Number(form.budget) || 0,
      guests: Number(form.guests) || 0,
      constraints: form.constraints,
      plan,
    });
    setSavedEvents(updated);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  const handleDeleteSaved = (id: string) => {
    setSavedEvents(deleteSavedEvent(id));
  };

  const handleDownload = () => {
    if (!plan) return;
    const md = buildMarkdown(
      displayType,
      form.dateWindow,
      Number(form.budget) || 0,
      Number(form.guests) || 0,
      state.strategy,
      state.audit,
      plan,
      state.log,
    );
    downloadMarkdown(`verified-plan-${displayType.toLowerCase().replace(/\s+/g, '-')}.md`, md);
  };

  const totalSpent = plan ? (plan.budget ?? []).reduce((s, b) => s + (Number(b.amount) || 0), 0) : 0;
  const revisedScore = plan && state.audit ? (() => {
    const issues = state.audit!.issuesFound ?? [];
    if (issues.length === 0) return Math.max(state.audit!.critiqueScore, 95);
    const criticals = issues.filter((i) => i.severity === 'Critical').length;
    const warnings = issues.length - criticals;
    return Math.min(96, Math.max(70, 100 - (criticals * 2 + warnings)));
  })() : null;

  const stats = [
    statCard(
      <Wallet className="h-4 w-4" />,
      'Budget',
      plan
        ? `₹${totalSpent.toLocaleString('en-IN')} / ₹${(Number(form.budget) || 0).toLocaleString('en-IN')}`
        : `₹${(Number(form.budget) || 0).toLocaleString('en-IN')}`,
    ),
    statCard(<Users className="h-4 w-4" />, 'Guests', `${Number(form.guests) || 0}`),
    statCard(
      <Ticket className="h-4 w-4" />,
      'Per Guest',
      plan && (Number(form.guests) || 0) > 0 ? `₹${Math.round(totalSpent / (Number(form.guests) || 1)).toLocaleString('en-IN')}` : '—',
    ),
    statCard(<CalendarRange className="h-4 w-4" />, 'Schedule Slots', plan ? `${plan.schedule?.length ?? 0}` : '—'),
  ];

  return (
    <div className="min-h-screen bg-[#05070d] text-slate-200">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-rose-500/[0.07] blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/25">
              <Sparkles className="h-5 w-5 text-slate-950" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Agent<span className="text-emerald-400">Trio</span>
              </h1>
              <p className="text-xs text-slate-400">AI Event Planner — Plan. Execute. Audit.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {state.usingDemo && (
              <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                Instant Demo Replay
              </span>
            )}
            {hasResults && (
              <button
                onClick={handleReset}
                disabled={running}
                className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 px-3.5 py-2 text-sm font-medium text-rose-300 transition hover:bg-rose-400/20 disabled:opacity-40"
              >
                <RotateCcw className="h-4 w-4" />
                Reset / New Event
              </button>
            )}
            <button
              onClick={() => setKeyModalOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <KeyRound className="h-4 w-4" />
              API Key Settings
              <span
                className={`h-2 w-2 rounded-full ${hasEnvKey() || userKey ? 'bg-emerald-400' : 'bg-amber-400'}`}
                title={hasEnvKey() || userKey ? 'Key configured' : 'No key — live runs need a key'}
              />
            </button>
          </div>
        </header>

        {/* Saved Events Bar (Multi-Event Organizer Vault) */}
        {savedEvents.length > 0 && (
          <div className="glass-card mt-6 rounded-2xl border border-emerald-400/20 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <FolderCheck className="h-4 w-4" />
                Saved Events Vault ({savedEvents.length})
              </div>
              <span className="text-[11px] text-slate-400">Stored locally in browser • Export calendar reminders anytime</span>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {savedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{ev.eventType}</p>
                    <p className="truncate text-[11px] text-slate-400">
                      ₹{ev.budget.toLocaleString('en-IN')} • {ev.guests} guests • Saved {ev.savedAt}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      onClick={() =>
                        downloadCalendarIcs(ev.eventType, ev.dateWindow, ev.budget, ev.guests, ev.constraints, ev.plan)
                      }
                      title="Download Calendar Reminder (.ics)"
                      className="rounded-lg border border-indigo-400/30 bg-indigo-400/10 p-1.5 text-indigo-300 transition hover:bg-indigo-400/20"
                    >
                      <BellRing className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteSaved(ev.id)}
                      title="Remove saved event"
                      className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:border-rose-400/30 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stat strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="glass-card flex items-center gap-3 rounded-xl p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">{s.label}</p>
                <p className="truncate font-display text-sm font-bold text-white">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="space-y-6">
            <EventInputPanel
              eventType={form.eventType}
              customType={form.customType}
              dateWindow={form.dateWindow}
              budget={form.budget}
              guests={form.guests}
              constraints={form.constraints}
              running={running}
              onChange={(field, value) => setForm((f) => ({ ...f, [field]: value }))}
              onLaunch={handleLaunch}
              onLoadTrap={handleLoadTrap}
              presets={[
                {
                  label: 'College Tech Fest • ₹50k',
                  type: 'College Tech Fest',
                  budget: '50000',
                  guests: '300',
                  constraints: 'Outdoor stage, food stalls, AV and lighting needed',
                },
                {
                  label: 'Birthday Party • ₹15k',
                  type: 'Birthday Party',
                  budget: '15000',
                  guests: '40',
                  constraints: 'Home terrace venue, evening timing, music system',
                },
                {
                  label: 'Workshop • ₹12k',
                  type: 'Hands-On Workshop',
                  budget: '12000',
                  guests: '60',
                  constraints: 'Indoor seminar hall, projector needed, hands-on kits',
                },
              ]}
              onPreset={applyPreset}
            />

            <button
              onClick={handleInstantDemo}
              disabled={running}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-indigo-400/40 bg-indigo-400/10 px-4 py-4 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-400/20 disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" />
              Run Instant Demo — no API key needed
            </button>
          </div>

          <WarRoom state={state} strategy={state.strategy} audit={state.audit} revisedScore={revisedScore} />
        </div>

        {/* Final plan */}
        {plan && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-white">Plan Delivered</h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleSavePlan}
                  className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/15 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/25"
                >
                  <Bookmark className="h-4 w-4" />
                  {justSaved ? 'Saved to Vault ✓' : 'Save Event Plan'}
                </button>
                <button
                  onClick={() =>
                    downloadCalendarIcs(
                      displayType,
                      form.dateWindow,
                      Number(form.budget) || 0,
                      Number(form.guests) || 0,
                      form.constraints,
                      plan,
                    )
                  }
                  className="flex items-center gap-2 rounded-xl border border-indigo-400/40 bg-indigo-400/15 px-4 py-2.5 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-400/25"
                >
                  <BellRing className="h-4 w-4" />
                  Add Reminder (.ics)
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  <Download className="h-4 w-4" />
                  Download Verified Plan (.md)
                </button>
              </div>
            </div>
            <PlanTabs plan={plan} totalBudget={Number(form.budget) || 0} guests={Number(form.guests) || 0} />
          </div>
        )}

        <footer className="mt-12 border-t border-white/5 pt-6 pb-4 text-center text-xs text-slate-600">
          AgentTrio — three AI agents (Mastermind · Workhorse · Devil's Advocate) turn a rough brief into a verified event plan.
        </footer>
      </div>

      <ApiKeyModal open={keyModalOpen} userKey={userKey} onSave={setUserKey} onClose={() => setKeyModalOpen(false)} />
    </div>
  );
}

export default App;
