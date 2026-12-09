import { useState } from 'react';
import { Wand2, Rocket, ChevronDown } from 'lucide-react';
import { SAMPLE_TRAP_EVENT } from '../lib/demoData';

interface Preset {
  label: string;
  type: string;
  budget: string;
  guests: string;
  constraints: string;
}

interface Props {
  eventType: string;
  customType: string;
  dateWindow: string;
  budget: string;
  guests: string;
  constraints: string;
  running: boolean;
  presets: Preset[];
  onChange: (field: string, value: string) => void;
  onLaunch: () => void;
  onLoadTrap: () => void;
  onPreset: (type: string, budget: string, guests: string, constraints: string) => void;
}

const EVENT_TYPES = ['College Tech Fest', 'Hands-On Workshop', 'Birthday Party', 'Hackathon', 'Cultural Night', 'Custom'];

export default function EventInputPanel(props: Props) {
  const [customOpen, setCustomOpen] = useState(false);
  const isCustom = props.eventType === 'Custom';
  const ready = props.running;

  return (
    <section className="glass-card rounded-2xl p-6">
      <h2 className="font-display text-lg font-semibold text-white">Event Brief</h2>
      <p className="mt-1 text-sm text-slate-400">Describe your event and the trio of agents will plan, execute and audit it.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {props.presets.map((p) => (
          <button
            key={p.label}
            onClick={() => props.onPreset(p.type, p.budget, p.guests, p.constraints)}
            disabled={ready}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-emerald-400/40 hover:bg-emerald-400/10 hover:text-emerald-300 disabled:opacity-40"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Event Type</label>
          <div className="relative">
            <select
              value={props.eventType}
              onChange={(e) => props.onChange('eventType', e.target.value)}
              disabled={ready}
              className="w-full appearance-none rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-50"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t} className="bg-slate-900">
                  {t}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
          {isCustom && (
            <input
              value={props.customType}
              onChange={(e) => props.onChange('customType', e.target.value)}
              placeholder="Describe your custom event"
              disabled={ready}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-50"
            />
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Date & Time Window</label>
          <input
            value={props.dateWindow}
            onChange={(e) => props.onChange('dateWindow', e.target.value)}
            placeholder="Dec 15, 2026 | 10:00 AM – 5:00 PM"
            disabled={ready}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-50"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Total Budget (₹)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">₹</span>
            <input
              type="number"
              min={0}
              value={props.budget}
              onChange={(e) => props.onChange('budget', e.target.value)}
              placeholder="25000"
              disabled={ready}
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-8 pr-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Expected Guests</label>
          <input
            type="number"
            min={1}
            value={props.guests}
            onChange={(e) => props.onChange('guests', e.target.value)}
            placeholder="150"
            disabled={ready}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-50"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Special Constraints</label>
          <textarea
            value={props.constraints}
            onChange={(e) => props.onChange('constraints', e.target.value)}
            placeholder="Outdoor venue, vegetarian catering, sound system needed"
            rows={3}
            disabled={ready}
            className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-50"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={props.onLaunch}
          disabled={ready}
          className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Rocket className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          {ready ? 'Agents Working…' : 'Launch Agent Trio'}
        </button>
        <button
          onClick={props.onLoadTrap}
          disabled={ready}
          className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm font-medium text-amber-300 transition hover:bg-amber-400/20 disabled:opacity-40"
          title="Loads a 200-guest, ₹6,000 budget event designed to trigger Devil's Advocate"
        >
          <Wand2 className="h-4 w-4" />
          Load Sample Trap Event
        </button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-slate-500">
        Sample trap event: {SAMPLE_TRAP_EVENT.guests} guests with only ₹{SAMPLE_TRAP_EVENT.budget.toLocaleString('en-IN')} — watch Devil's Advocate catch the impossible math.
      </p>
    </section>
  );
}
