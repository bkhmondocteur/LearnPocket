import { describe, expect, it } from 'vitest';
import {
  computeNextRevision,
  getItemTrend,
  getSheetAverageScore,
  getUrgentReviewQueue,
} from './spacedRepetition';
import { createDemoState } from '../data/demoData';

describe('computeNextRevision', () => {
  it('resets to J+1 when score < 6', () => {
    const res = computeNextRevision('J+14', 5, false, '2026-12-31');
    expect(res.nextStage).toBe('J+1');
    expect(res.intervalDays).toBe(1);
    expect(res.nextReviewDate).toBe('2027-01-01');
    expect(res.status).toBe('reset');
    expect(res.ruleApplied).toBe('reset');
  });

  it('resets to J+1 when hesitation is flagged even if score >= 6', () => {
    const res = computeNextRevision('J+7', 8, true, '2026-12-31');
    expect(res.nextStage).toBe('J+1');
    expect(res.status).toBe('reset');
  });

  it('advances one standard stage when score is 6 or 7', () => {
    const res = computeNextRevision('J+3', 7, false, '2026-12-31');
    expect(res.nextStage).toBe('J+7');
    expect(res.intervalDays).toBe(7);
    expect(res.nextReviewDate).toBe('2027-01-07');
    expect(res.status).toBe('upcoming');
    expect(res.ruleApplied).toBe('standard');
  });

  it('consolidates and doubles interval when score >= 8', () => {
    const res = computeNextRevision('J+3', 9, false, '2026-12-31');
    expect(res.nextStage).toBe('J+14');
    expect(res.intervalDays).toBe(14);
    expect(res.nextReviewDate).toBe('2027-01-14');
    expect(res.ruleApplied).toBe('consolidated');
  });

  it('marks item as mastered when reaching J+60 with high score', () => {
    const res = computeNextRevision('J+30', 9, false, '2026-12-31');
    expect(res.nextStage).toBe('J+60');
    expect(res.status).toBe('mastered');
  });
});

describe('urgency queue, trends and averages', () => {
  it('sorts overdue items before due today items', () => {
    const demo = createDemoState('2026-12-31');
    const queue = getUrgentReviewQueue(demo.sheets, demo.attempts, '2026-12-31');
    expect(queue.length).toBeGreaterThan(0);
    expect(queue[0].daysDelta).toBeLessThan(0);
  });

  it('computes item trend and sheet average', () => {
    const demo = createDemoState('2026-12-31');
    expect(getItemTrend('item-math-1', demo.attempts)).toBe('relapse');
    expect(getItemTrend('item-math-2', demo.attempts)).toBe('progression');
    const avg = getSheetAverageScore(demo.sheets[0], demo.attempts);
    expect(avg).toBeTypeOf('number');
  });
});
