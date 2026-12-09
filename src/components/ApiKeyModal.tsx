import { useEffect, useState } from 'react';
import { X, KeyRound, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { hasEnvKey } from '../lib/gemini';

interface Props {
  open: boolean;
  userKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}

export default function ApiKeyModal({ open, userKey, onSave, onClose }: Props) {
  const [value, setValue] = useState(userKey);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (open) setValue(userKey);
  }, [open, userKey]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-card relative w-full max-w-md rounded-2xl bg-slate-900/95 p-6 shadow-2xl animate-fadeInUp">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">API Key Settings</h2>
            <p className="text-xs text-slate-400">Gemini key for live agent runs</p>
          </div>
        </div>

        {hasEnvKey() && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            A key is pre-configured for this app — you can leave this blank and go live directly.
          </div>
        )}

        <label className="mb-1.5 block text-sm font-medium text-slate-300">Gemini API Key</label>
        <div className="relative">
          <input
            type={show ? 'text' : 'password'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={hasEnvKey() ? 'Using built-in key…' : 'Paste your Gemini API key'}
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-3 pr-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20"
          />
          <button
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-white"
            aria-label={show ? 'Hide key' : 'Show key'}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          Your key is kept in this browser session only and sent directly to Google. Get a free key from Google AI Studio.
        </p>

        <div className="mt-5 flex gap-3">
          <button
            onClick={() => {
              onSave(value.trim());
              onClose();
            }}
            className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Save Key
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
