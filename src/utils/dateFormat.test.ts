import { describe, expect, it } from 'vitest';
import {
  formatDateInputMask,
  isoToDisplayDate,
  parseDisplayDateToIso,
} from './dateFormat';

describe('dateFormat utilities', () => {
  it('converts ISO YYYY-MM-DD to jj/mm/aaaa', () => {
    expect(isoToDisplayDate('2026-12-31')).toBe('31/12/2026');
  });

  it('auto-inserts slashes during manual typing', () => {
    expect(formatDateInputMask('31122026')).toBe('31/12/2026');
    expect(formatDateInputMask('3112')).toBe('31/12');
    expect(formatDateInputMask('31')).toBe('31');
  });

  it('validates real calendar dates and rejects invalid ones', () => {
    expect(parseDisplayDateToIso('31/12/2026')).toBe('2026-12-31');
    expect(parseDisplayDateToIso('31/02/2026')).toBeNull();
    expect(parseDisplayDateToIso('99/13/2026')).toBeNull();
  });
});
