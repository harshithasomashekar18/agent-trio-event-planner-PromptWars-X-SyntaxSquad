import { describe, it, expect } from 'vitest';
import { safeParseJson, getApiKey } from './gemini';
import { SAMPLE_TRAP_EVENT } from './demoData';
import { buildMarkdown } from './exportMd';

describe('AgentTrio Core Logic & Audit Suite', () => {
  it('parses clean JSON objects accurately', () => {
    const result = safeParseJson<{ approved: boolean; critiqueScore: number }>(
      '{"approved": true, "critiqueScore": 92}'
    );
    expect(result.approved).toBe(true);
    expect(result.critiqueScore).toBe(92);
  });

  it('strips markdown json code fences and extracts valid JSON', () => {
    const raw = '```json\n{"strategySummary": "Phased college fest plan", "phases": ["Setup", "Execution"]}\n```';
    const result = safeParseJson<{ strategySummary: string; phases: string[] }>(raw);
    expect(result.strategySummary).toBe('Phased college fest plan');
    expect(result.phases).toHaveLength(2);
  });

  it('throws clear error when no Gemini API key is configured', () => {
    expect(() => getApiKey('')).toThrow(/No Gemini API key set/i);
  });

  it('returns trimmed user API key when provided', () => {
    expect(getApiKey('  AIzaSyTestKey123  ')).toBe('AIzaSyTestKey123');
  });

  it('validates Trap Event stress-test budget constraints', () => {
    expect(SAMPLE_TRAP_EVENT.guests).toBe(200);
    expect(SAMPLE_TRAP_EVENT.budget).toBe(6000);
    const perGuestBudget = SAMPLE_TRAP_EVENT.budget / SAMPLE_TRAP_EVENT.guests;
    expect(perGuestBudget).toBeLessThanOrEqual(30);
  });

  it('generates valid Markdown report with verified plan details', () => {
    const md = buildMarkdown(
      'Hackathon',
      'Dec 15, 2026',
      10000,
      50,
      null,
      null,
      {
        revisionSummary: 'All budget items verified.',
        schedule: [{ time: '10:00 AM', activity: 'Opening Keynote', owner: 'Lead' }],
        budget: [{ category: 'Catering', amount: 5000, notes: 'Lunch boxes' }],
        checklist: [{ phase: 'Pre-Event', task: 'Confirm Wi-Fi bandwidth', priority: 'High' }],
      },
      []
    );
    expect(md).toContain('Hackathon');
    expect(md).toContain('Opening Keynote');
    expect(md).toContain('5,000');
  });
});
