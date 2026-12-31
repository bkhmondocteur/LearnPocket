import type { LanguageCode, RevisionItem } from '../types/learnPocket';

export const STANDARD_PAGE1_CAPACITY = 8;
export const STANDARD_PAGE2_CAPACITY = 11;
export const COMPACT_PAGE1_CAPACITY = 11;
export const COMPACT_PAGE2_CAPACITY = 14;

export interface TwoPagePaginationResult {
  page1Items: RevisionItem[];
  page2Items: RevisionItem[];
  overflowItems: RevisionItem[];
  overflowCount: number;
  page1Capacity: number;
  page2Capacity: number;
  totalCapacity: number;
  exceedsTwoPages: boolean;
}

export function paginateForTwoPages(
  items: RevisionItem[],
  compact = false
): TwoPagePaginationResult {
  const page1Capacity = compact ? COMPACT_PAGE1_CAPACITY : STANDARD_PAGE1_CAPACITY;
  const page2Capacity = compact ? COMPACT_PAGE2_CAPACITY : STANDARD_PAGE2_CAPACITY;
  const totalCapacity = page1Capacity + page2Capacity;

  const page1Items = items.slice(0, page1Capacity);
  const page2Items = items.slice(page1Capacity, totalCapacity);
  const overflowItems = items.slice(totalCapacity);

  return {
    page1Items,
    page2Items,
    overflowItems,
    overflowCount: overflowItems.length,
    page1Capacity,
    page2Capacity,
    totalCapacity,
    exceedsTwoPages: overflowItems.length > 0,
  };
}

export function buildPdfFilename(subjectName: string, language: LanguageCode): string {
  const cleanSubject = subjectName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\u0600-\u06FF]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'Matiere';
  const langSuffix = language.toUpperCase();
  return `LearnPocket_${cleanSubject}_${langSuffix}.pdf`;
}
