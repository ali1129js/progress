import raw from './data.json';

export type Week = {
  id: string;
  label: string;
  range: string;
  monday: string;
  sunday: string;
  cards: number;
  commits: number;
  inProgress: boolean;
};

export type DayPoint = {
  date: string;
  label: string;
  cards: number;
  commits: number;
};

export type Card = {
  id: string;
  repo: string;
  summary: string;
  date: string;
  week: string;
  url: string | null;
  linkLabel: string | null;
  fileOnly: boolean;
};

export type PlanItem = {
  id: string;
  repo: string;
  size: string;
  summary: string;
};

export type FileOnlyItem = {
  id: string;
  repo: string;
  needsDecision: boolean;
  summary: string;
};

export type Decision = {
  id: string;
  title: string;
  detail: string;
};

export type SiteData = {
  asOf: string;
  asOfLabel: string;
  timezone: string;
  stats: {
    completedCards: number;
    openOnBoard: number;
    unflagged: number;
    needsDecision: number;
    crt: number;
    publicCommits: number;
  };
  weeks: Week[];
  byDay: DayPoint[];
  cards: Card[];
  plans: {
    next: PlanItem[];
    later: PlanItem[];
    needsDecision: PlanItem[];
    crt: PlanItem[];
    fileOnly: FileOnlyItem[];
  };
  openDecisions: Decision[];
  notes: string[];
};

export const data = raw as SiteData;
