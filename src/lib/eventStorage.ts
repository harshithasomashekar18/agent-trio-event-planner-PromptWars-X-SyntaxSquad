import { PlanDraft } from './types';

export interface SavedEventRecord {
  id: string;
  savedAt: string;
  eventType: string;
  dateWindow: string;
  budget: number;
  guests: number;
  constraints: string;
  plan: PlanDraft;
}

const STORAGE_KEY = 'agenttrio_saved_events_v1';

export function getSavedEvents(): SavedEventRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEventRecord(record: Omit<SavedEventRecord, 'id' | 'savedAt'>): SavedEventRecord[] {
  const existing = getSavedEvents();
  const newItem: SavedEventRecord = {
    ...record,
    id: `${Date.now()}`,
    savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
  const updated = [newItem, ...existing].slice(0, 10);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteSavedEvent(id: string): SavedEventRecord[] {
  const updated = getSavedEvents().filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function downloadCalendarIcs(
  eventType: string,
  dateWindow: string,
  budget: number,
  guests: number,
  constraints: string,
  plan: PlanDraft,
) {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const yyyy = tomorrow.getFullYear();
  const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const dd = String(tomorrow.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;

  const scheduleSummary = (plan.schedule ?? [])
    .map((s) => `${s.time} - ${s.activity} (${s.owner})`)
    .join('\\n');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AgentTrio//Multi-Agent Event Planner//EN',
    'BEGIN:VEVENT',
    `UID:agenttrio-${Date.now()}@promptwars`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${dateStr}T090000`,
    `DTEND:${dateStr}T170000`,
    `SUMMARY:${eventType} (${guests} Guests | INR ${budget.toLocaleString('en-IN')})`,
    `DESCRIPTION:Verified by AgentTrio (Mastermind, Workhorse & Devil's Advocate)\\nDate Window: ${dateWindow}\\nConstraints: ${constraints || 'None'}\\n\\nSchedule:\\n${scheduleSummary}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT24H',
    'ACTION:DISPLAY',
    `DESCRIPTION:24-Hour Reminder: ${eventType} tomorrow!`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    `DESCRIPTION:1-Hour Reminder: ${eventType} starts soon!`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${eventType.toLowerCase().replace(/\s+/g, '-')}-reminder.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
