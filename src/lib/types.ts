export interface Strategy {
  strategySummary: string;
  phases: string[];
  budgetRules: string[];
}

export interface ScheduleItem {
  time: string;
  activity: string;
  owner: string;
}

export interface BudgetItem {
  category: string;
  amount: number;
  notes: string;
}

export interface ChecklistItem {
  phase: 'Pre-Event' | 'Event-Day';
  task: string;
  priority: 'High' | 'Medium';
}

export interface PlanDraft {
  schedule: ScheduleItem[];
  budget: BudgetItem[];
  checklist: ChecklistItem[];
}

export interface AuditIssue {
  severity: 'Critical' | 'Warning';
  area: string;
  problem: string;
  fixInstruction: string;
}

export interface Audit {
  approved: boolean;
  critiqueScore: number;
  issuesFound: AuditIssue[];
}

export interface FinalPlan extends PlanDraft {
  revisionSummary: string;
}

export type AgentStepStatus = 'idle' | 'running' | 'done' | 'error';

export interface LogEntry {
  id: number;
  agent: 'Mastermind' | 'Workhorse' | 'Devil' | 'system';
  text: string;
  timestamp: string;
}

export interface EventInput {
  eventType: string;
  customType: string;
  dateWindow: string;
  budget: number;
  guests: number;
  constraints: string;
}

export type PlanPhase = 'idle' | 'running' | 'complete';

export interface PipelineState {
  phase: PlanPhase;
  currentStep: number;
  strategy: Strategy | null;
  draft: PlanDraft | null;
  audit: Audit | null;
  finalPlan: FinalPlan | null;
  log: LogEntry[];
  stepStatus: Record<0 | 1 | 2 | 3, AgentStepStatus>;
  error: string | null;
  usingDemo: boolean;
}
