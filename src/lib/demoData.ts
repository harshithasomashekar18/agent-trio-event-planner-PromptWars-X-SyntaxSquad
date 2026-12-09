import type { Audit, FinalPlan, PlanDraft, Strategy } from './types';

export const SAMPLE_TRAP_EVENT = {
  eventType: 'Hackathon',
  dateWindow: 'Dec 15, 2026 | 10:00 AM – 5:00 PM',
  budget: 6000,
  guests: 200,
  constraints: 'Outdoor venue, vegetarian catering, sound system needed',
};

export const DEMO_STRATEGY: Strategy = {
  strategySummary:
    'A 200-guest hackathon with an aggressive ₹6,000 budget demands ruthless prioritization. The plan favors a college campus venue (free or nominal), student volunteers instead of paid staff, and a simple vegetarian catering model. Every rupee must be tracked against a strict per-guest ceiling of ₹30.',
  phases: [
    'Phase 1 — Venue & Permissions (lock campus ground, police/college NOC)',
    'Phase 2 — Catering & Logistics (vegetarian menu, water, sanitation)',
    'Phase 3 — Tech Setup (sound system, power backup, Wi-Fi, judging stations)',
    'Phase 4 — Registration & Volunteers (check-in desk, crowd marshals)',
    'Phase 5 — Judging & Awards (rubric, prizes, certificates)',
  ],
  budgetRules: [
    'Cap food + venue combined at 60% of total budget',
    'Per-guest all-in cost must not exceed ₹30',
    'Reserve at least 10% of budget as contingency',
    'Never commit to paid staff — use volunteer crews',
    'Every vendor quote must be compared against at least one alternative',
  ],
};

export const DEMO_DRAFT: PlanDraft = {
  schedule: [
    { time: '08:00 AM', activity: 'Volunteer briefing & venue setup, sound check', owner: 'Workhorse Ops' },
    { time: '09:30 AM', activity: 'Registration desk opens, kit bag distribution', owner: 'Volunteer Team A' },
    { time: '10:00 AM', activity: 'Opening ceremony & problem statement reveal', owner: 'Event Lead' },
    { time: '10:30 AM', activity: 'Hackathon build window opens', owner: 'All Participants' },
    { time: '12:30 PM', activity: 'Lunch service — vegetarian buffet', owner: 'Catering Partner' },
    { time: '01:15 PM', activity: 'Mid-day mentor round & progress checkpoint', owner: 'Mentors' },
    { time: '03:30 PM', activity: 'Project submissions close, first-round review', owner: 'Judging Panel' },
    { time: '04:15 PM', activity: 'Top 5 team pitches & live judging', owner: 'Judging Panel' },
    { time: '04:50 PM', activity: 'Awards, certificates & closing note', owner: 'Event Lead' },
  ],
  budget: [
    { category: 'Catering (Veg)', amount: 4500, notes: 'Lunch + snacks for 200 guests at ₹22.5 per head' },
    { category: 'Venue (Campus Ground)', amount: 3000, notes: 'Outdoor ground cleaning + basic setup fee' },
    { category: 'Sound System & Power', amount: 2000, notes: 'Speaker hire, mics, generator rental' },
    { category: 'Prizes & Certificates', amount: 2500, notes: 'Winner pool + printed certificates' },
    { category: 'Decor & Signage', amount: 1200, notes: 'Banner, stage decor, direction boards' },
  ],
  checklist: [
    { phase: 'Pre-Event', task: 'Book campus ground & secure written NOC', priority: 'High' },
    { phase: 'Pre-Event', task: 'Confirm vegetarian caterer with tasting round', priority: 'High' },
    { phase: 'Pre-Event', task: 'Recruit & train 15 volunteers', priority: 'High' },
    { phase: 'Pre-Event', task: 'Design registration form & publicity posters', priority: 'Medium' },
    { phase: 'Pre-Event', task: 'Print certificates and judge scorecards', priority: 'Medium' },
    { phase: 'Event-Day', task: 'Sound check and power backup test by 8:30 AM', priority: 'High' },
    { phase: 'Event-Day', task: 'Set up drinking water stations & first-aid kit', priority: 'High' },
    { phase: 'Event-Day', task: 'Registration desk staffed 30 min before start', priority: 'High' },
    { phase: 'Event-Day', task: 'Photographer coverage of key moments', priority: 'Medium' },
  ],
};

export const DEMO_AUDIT: Audit = {
  approved: false,
  critiqueScore: 41,
  issuesFound: [
    {
      severity: 'Critical',
      area: 'Budget Math',
      problem:
        'Draft budget totals ₹13,200 against a total budget of ₹6,000 — an overrun of ₹7,200 (120% over). Catering alone at ₹4,500 is 75% of the entire budget.',
      fixInstruction:
        'Cut the budget to fit ₹6,000 total: negotiate caterer to ₹3,000 (₹15/head simple veg meal + snacks), use free campus ground via NOC, rent local PA system for ₹1,000, cap prizes at ₹1,400 with sponsor support, and reduce decor to ₹600 using student-made signage.',
    },
    {
      severity: 'Critical',
      area: 'Per-Guest Cost',
      problem:
        'Venue + catering per guest is ₹37.5, nearly double the realistic ceiling for this budget class. Draft implies premium venue and premium catering the budget cannot absorb.',
      fixInstruction:
        'Anchor venue to zero-cost college property and simplify catering to a one-dish veg meal + beverage at ₹15/head, keeping combined per-guest cost under ₹16.',
    },
    {
      severity: 'Warning',
      area: 'Schedule Buffer',
      problem:
        'Submission closes 03:30 PM and pitches begin 04:15 PM with judging of 5 teams packed into 35 minutes — no buffer for overruns, and lunch-to-mentor gap leaves participants idle only 45 minutes before a checkpoint.',
      fixInstruction:
        'Move submissions to 03:15 PM, start pitches at 03:45 PM with a strict 8-minute per-team slot plus 2-minute buffer, and end awards by 4:55 PM.',
    },
    {
      severity: 'Warning',
      area: 'Missing Logistics',
      problem:
        'No mention of rain contingency for an outdoor venue, no first-aid station, and no drinking water plan despite a 200-guest outdoor event.',
      fixInstruction:
        'Add a rain-plan (nearby hall on standby), one first-aid desk with a trained volunteer, and two water stations budgeted within catering line.',
    },
  ],
};

export const DEMO_FINAL: FinalPlan = {
  schedule: [
    { time: '08:00 AM', activity: 'Volunteer briefing & venue setup, sound check', owner: 'Workhorse Ops' },
    { time: '09:30 AM', activity: 'Registration desk opens, kit distribution', owner: 'Volunteer Team A' },
    { time: '10:00 AM', activity: 'Opening ceremony & problem statement reveal', owner: 'Event Lead' },
    { time: '10:30 AM', activity: 'Hackathon build window opens', owner: 'All Participants' },
    { time: '12:30 PM', activity: 'Lunch service — simple vegetarian meal + beverage', owner: 'Catering Partner' },
    { time: '01:15 PM', activity: 'Mentor round & progress checkpoint', owner: 'Mentors' },
    { time: '02:30 PM', activity: 'Snack & water station refill round', owner: 'Volunteer Team B' },
    { time: '03:15 PM', activity: 'Project submissions close', owner: 'Judging Panel' },
    { time: '03:45 PM', activity: 'Top 5 team pitches — 8 min each + 2 min buffer', owner: 'Judging Panel' },
    { time: '04:55 PM', activity: 'Awards, certificates & closing note', owner: 'Event Lead' },
  ],
  budget: [
    { category: 'Catering (Veg)', amount: 3000, notes: '₹15/head simple veg meal + beverage for 200, includes 2 water stations' },
    { category: 'Venue (Campus Ground)', amount: 0, notes: 'Free via college NOC — nominal cleaning covered by maintenance dept' },
    { category: 'Sound System & Power', amount: 1000, notes: 'Local PA rental + mics; college generator for power backup' },
    { category: 'Prizes & Certificates', amount: 1400, notes: 'Winner pool ₹1,200 + printed certificates; sponsor outreach active' },
    { category: 'Decor & Signage', amount: 600, notes: 'Student-made banners, stage decor, direction boards' },
  ],
  checklist: [
    { phase: 'Pre-Event', task: 'Book campus ground & secure written NOC', priority: 'High' },
    { phase: 'Pre-Event', task: 'Confirm vegetarian caterer at ₹15/head with tasting round', priority: 'High' },
    { phase: 'Pre-Event', task: 'Recruit & train 15 volunteers', priority: 'High' },
    { phase: 'Pre-Event', task: 'Arrange rain-contingency hall booking with college admin', priority: 'High' },
    { phase: 'Pre-Event', task: 'Print certificates and judge scorecards', priority: 'Medium' },
    { phase: 'Pre-Event', task: 'Design registration form & publicity posters', priority: 'Medium' },
    { phase: 'Event-Day', task: 'Sound check and power backup test by 8:30 AM', priority: 'High' },
    { phase: 'Event-Day', task: 'Set up 2 drinking water stations & first-aid desk', priority: 'High' },
    { phase: 'Event-Day', task: 'Registration desk staffed 30 min before start', priority: 'High' },
    { phase: 'Event-Day', task: 'Verify rain-plan hall readiness before 10 AM', priority: 'High' },
    { phase: 'Event-Day', task: 'Photographer coverage of key moments', priority: 'Medium' },
  ],
  revisionSummary:
    'Workhorse rebuilt the plan around a zero-cost campus venue and a ₹15/head vegetarian menu, bringing the total to ₹6,000 exactly (₹0 venue freed ₹3,000 for prizes and contingency). Pitch slots now carry strict buffers, and rain contingency, first-aid, and water stations were added as new logistics lines.',
};
