import type {
  RevisionItem,
  RevisionStage,
  RevisionStatus,
  ReviewAttempt,
  SubjectSheet,
  TrendDirection,
} from '../types/learnPocket';

export const STAGE_ORDER: RevisionStage[] = [
  'J0',
  'J+1',
  'J+3',
  'J+7',
  'J+14',
  'J+30',
  'J+60',
];

export const STAGE_DAYS: Record<RevisionStage, number> = {
  J0: 0,
  'J+1': 1,
  'J+3': 3,
  'J+7': 7,
  'J+14': 14,
  'J+30': 30,
  'J+60': 60,
};

export interface NextRevisionCalculation {
  nextStage: RevisionStage;
  intervalDays: number;
  nextReviewDate: string;
  status: RevisionStatus;
  ruleApplied: 'reset' | 'standard' | 'consolidated';
}

/** Format a Date as local YYYY-MM-DD. */
export function toIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Add `days` calendar days to a YYYY-MM-DD date string. */
export function addDays(baseIsoDate: string, days: number): string {
  const [y, m, d] = baseIsoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return toIsoDate(dt);
}

/** Difference in whole calendar days: target - reference. Negative means overdue. */
export function diffDays(targetIsoDate: string, referenceIsoDate: string = toIsoDate()): number {
  const [ty, tm, td] = targetIsoDate.split('-').map(Number);
  const [ry, rm, rd] = referenceIsoDate.split('-').map(Number);
  const t = Date.UTC(ty, (tm || 1) - 1, td || 1);
  const r = Date.UTC(ry, (rm || 1) - 1, rd || 1);
  return Math.round((t - r) / 86_400_000);
}

/**
 * Compute next stage, interval, date and status from a 1–10 review score.
 * - score < 6 or hesitation -> reset to J+1 (1 day)
 * - score 6..7 -> standard next stage
 * - score >= 8 -> consolidation / interval doubling (advance 2 stages or mark mastered at J+60)
 */
export function computeNextRevision(
  currentStage: RevisionStage,
  rawScore: number,
  hesitation = false,
  referenceDate: string = toIsoDate()
): NextRevisionCalculation {
  const score = Math.max(1, Math.min(10, Math.round(rawScore)));
  const currentIdx = Math.max(0, STAGE_ORDER.indexOf(currentStage));

  if (score < 6 || hesitation) {
    return {
      nextStage: 'J+1',
      intervalDays: 1,
      nextReviewDate: addDays(referenceDate, 1),
      status: 'reset',
      ruleApplied: 'reset',
    };
  }

  if (score >= 8) {
    const doubledIdx = Math.min(STAGE_ORDER.length - 1, currentIdx + 2);
    const nextStage = STAGE_ORDER[doubledIdx];
    const isMastered = currentIdx >= STAGE_ORDER.length - 2;
    const intervalDays = currentStage === 'J+60' ? 90 : STAGE_DAYS[nextStage];
    return {
      nextStage,
      intervalDays,
      nextReviewDate: addDays(referenceDate, intervalDays),
      status: isMastered ? 'mastered' : 'upcoming',
      ruleApplied: 'consolidated',
    };
  }

  // score 6 or 7: standard next stage
  const nextIdx = Math.min(STAGE_ORDER.length - 1, currentIdx + 1);
  const nextStage = STAGE_ORDER[nextIdx];
  const isMastered = currentStage === 'J+60';
  const intervalDays = STAGE_DAYS[nextStage];
  return {
    nextStage,
    intervalDays,
    nextReviewDate: addDays(referenceDate, intervalDays),
    status: isMastered ? 'mastered' : 'upcoming',
    ruleApplied: 'standard',
  };
}

/** Return attempts for an item sorted chronologically (oldest -> newest). */
export function getItemAttempts(itemId: string, allAttempts: ReviewAttempt[]): ReviewAttempt[] {
  return allAttempts
    .filter((a) => a.itemId === itemId)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getLatestAttempt(
  itemId: string,
  allAttempts: ReviewAttempt[]
): ReviewAttempt | undefined {
  const list = getItemAttempts(itemId, allAttempts);
  return list[list.length - 1];
}

export function getItemTrend(itemId: string, allAttempts: ReviewAttempt[]): TrendDirection {
  const list = getItemAttempts(itemId, allAttempts);
  if (list.length === 0) return 'new';
  const last = list[list.length - 1];
  if (last.score < 6) return 'relapse';
  if (list.length === 1) return 'new';
  const prev = list[list.length - 2];
  if (last.score > prev.score) return 'progression';
  if (last.score < prev.score) return 'relapse';
  return 'stagnation';
}

export function getSheetAverageScore(
  sheet: SubjectSheet,
  allAttempts: ReviewAttempt[]
): number | null {
  const latestScores: number[] = [];
  for (const item of sheet.items) {
    const latest = getLatestAttempt(item.id, allAttempts);
    if (latest) latestScores.push(latest.score);
  }
  if (latestScores.length === 0) return null;
  const sum = latestScores.reduce((acc, s) => acc + s, 0);
  return Math.round((sum / latestScores.length) * 10) / 10;
}

export interface DueItemEntry {
  sheet: SubjectSheet;
  item: RevisionItem;
  daysDelta: number; // < 0 overdue, 0 today, > 0 upcoming
  latestAttempt?: ReviewAttempt;
  urgencyRank: number;
}

/**
 * Build sorted list for the "À réviser aujourd'hui" dashboard:
 * 1. Overdue items (most overdue first, then lowest score)
 * 2. Due today items (lowest score / reset first)
 * 3. Weak-score (< 6) items even if rescheduled for tomorrow
 */
export function getUrgentReviewQueue(
  sheets: SubjectSheet[],
  allAttempts: ReviewAttempt[],
  today: string = toIsoDate()
): DueItemEntry[] {
  const entries: DueItemEntry[] = [];

  for (const sheet of sheets) {
    for (const item of sheet.items) {
      const daysDelta = diffDays(item.nextReviewDate, today);
      const latestAttempt = getLatestAttempt(item.id, allAttempts);
      const isWeak = latestAttempt !== undefined && latestAttempt.score < 6;
      const isDueOrOverdue = daysDelta <= 0 || item.status === 'due' || item.status === 'reset';

      if (!isDueOrOverdue && !isWeak) continue;

      let urgencyRank = 0;
      if (daysDelta < 0) {
        // Overdue: highest priority
        urgencyRank = 1000 + Math.abs(daysDelta) * 20 + (isWeak ? 50 : 0);
      } else if (daysDelta === 0 || item.status === 'due') {
        urgencyRank = 500 + (item.status === 'reset' ? 100 : 0) + (isWeak ? 60 : 0);
      } else if (isWeak || item.status === 'reset') {
        urgencyRank = 200 + (10 - (latestAttempt?.score ?? 5)) * 10;
      }

      entries.push({
        sheet,
        item,
        daysDelta,
        latestAttempt,
        urgencyRank,
      });
    }
  }

  return entries.sort((a, b) => {
    if (b.urgencyRank !== a.urgencyRank) return b.urgencyRank - a.urgencyRank;
    const scoreA = a.latestAttempt?.score ?? 5;
    const scoreB = b.latestAttempt?.score ?? 5;
    return scoreA - scoreB;
  });
}

export interface StageTimelineNode {
  stage: RevisionStage;
  plannedDate: string;
  state: 'evaluated' | 'current' | 'upcoming';
  attempt?: ReviewAttempt;
}

/**
 * Construit la frise des 7 paliers (J0 -> J+60) d'une notion avec les dates prévues
 * et les évaluations déjà saisies.
 */
export function buildStageSchedule(
  item: RevisionItem,
  allAttempts: ReviewAttempt[]
): StageTimelineNode[] {
  const itemAttempts = getItemAttempts(item.id, allAttempts);
  const currentIdx = Math.max(0, STAGE_ORDER.indexOf(item.currentStage));
  const currentDays = STAGE_DAYS[item.currentStage];

  return STAGE_ORDER.map((stage, idx) => {
    const matchingAttempts = itemAttempts.filter((a) => a.stage === stage);
    const latestForStage = matchingAttempts[matchingAttempts.length - 1];

    if (idx === currentIdx) {
      return {
        stage,
        plannedDate: item.nextReviewDate,
        state: 'current',
        attempt: latestForStage,
      };
    }

    if (idx < currentIdx) {
      return {
        stage,
        plannedDate: latestForStage?.date ?? item.nextReviewDate,
        state: 'evaluated',
        attempt: latestForStage,
      };
    }

    const deltaDays = STAGE_DAYS[stage] - currentDays;
    return {
      stage,
      plannedDate: addDays(item.nextReviewDate, deltaDays),
      state: 'upcoming',
      attempt: latestForStage,
    };
  });
}
