import { describe, expect, it } from 'vitest';
import {
  buildPdfFilename,
  paginateForTwoPages,
  STANDARD_PAGE1_CAPACITY,
  STANDARD_PAGE2_CAPACITY,
} from './pdfPagination';
import type { RevisionItem } from '../types/learnPocket';

function makeItems(count: number): RevisionItem[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `i-${idx}`,
    title: `Notion ${idx + 1}`,
    chapter: 'Ch 1',
    notes: 'Obs',
    currentStage: 'J0',
    nextReviewDate: '2026-12-31',
    status: 'due',
  }));
}

describe('pdfPagination', () => {
  it('fits standard capacity within 2 pages without overflow', () => {
    const total = STANDARD_PAGE1_CAPACITY + STANDARD_PAGE2_CAPACITY;
    const res = paginateForTwoPages(makeItems(total), false);
    expect(res.page1Items).toHaveLength(STANDARD_PAGE1_CAPACITY);
    expect(res.page2Items).toHaveLength(STANDARD_PAGE2_CAPACITY);
    expect(res.exceedsTwoPages).toBe(false);
    expect(res.overflowCount).toBe(0);
  });

  it('detects overflow and provides Lot 2 items', () => {
    const res = paginateForTwoPages(makeItems(22), false);
    expect(res.exceedsTwoPages).toBe(true);
    expect(res.overflowCount).toBe(3);

    const compactRes = paginateForTwoPages(makeItems(22), true);
    expect(compactRes.exceedsTwoPages).toBe(false);
  });

  it('formats filenames per language', () => {
    expect(buildPdfFilename('Mathématiques — Analyse', 'fr')).toBe(
      'LearnPocket_Mathematiques_Analyse_FR.pdf'
    );
    expect(buildPdfFilename('Physics', 'en')).toBe('LearnPocket_Physics_EN.pdf');
    expect(buildPdfFilename('الوراثة', 'ar')).toBe('LearnPocket_الوراثة_AR.pdf');
  });
});
