import { useCallback, useEffect, useState } from 'react';
import { createEmptyState } from '../data/demoData';
import { computeNextRevision, toIsoDate } from '../engine/spacedRepetition';
import type {
  LanguageCode,
  LearnPocketState,
  ReminderRule,
  ReviewAttempt,
  RevisionItem,
  ScheduledReminderLog,
  StudentProfile,
  SubjectSheet,
} from '../types/learnPocket';

const STORAGE_KEY = 'learnpocket.state.v2';

function loadInitialState(): LearnPocketState {
  if (typeof window === 'undefined') return createEmptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as LearnPocketState;
    if (!parsed || !parsed.profile || !Array.isArray(parsed.sheets)) {
      return createEmptyState();
    }
    return parsed;
  } catch {
    return createEmptyState();
  }
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function useLearnPocketStore() {
  const [state, setState] = useState<LearnPocketState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const createSheet = useCallback((subjectName: string, language: LanguageCode): SubjectSheet => {
    const today = toIsoDate();
    const newSheet: SubjectSheet = {
      id: makeId('sheet'),
      studentId: state.profile.id,
      subjectName: subjectName.trim(),
      language,
      items: [],
      createdAt: today,
      updatedAt: today,
    };
    setState((prev) => ({
      ...prev,
      sheets: [...prev.sheets, newSheet],
    }));
    return newSheet;
  }, [state.profile.id]);

  const updateSheetLanguage = useCallback((sheetId: string, language: LanguageCode) => {
    setState((prev) => ({
      ...prev,
      sheets: prev.sheets.map((s) =>
        s.id === sheetId ? { ...s, language, updatedAt: toIsoDate() } : s
      ),
    }));
  }, []);

  const deleteSheet = useCallback((sheetId: string) => {
    setState((prev) => {
      const target = prev.sheets.find((s) => s.id === sheetId);
      const removedItemIds = new Set(target?.items.map((i) => i.id) ?? []);
      return {
        ...prev,
        sheets: prev.sheets.filter((s) => s.id !== sheetId),
        attempts: prev.attempts.filter((a) => !removedItemIds.has(a.itemId)),
      };
    });
  }, []);

  const addItem = useCallback(
    (
      sheetId: string,
      payload: {
        title: string;
        chapter: string;
        notes: string;
        nextReviewDate?: string;
        subItems?: string[];
      }
    ) => {
      const today = toIsoDate();
      const targetDate = payload.nextReviewDate || today;
      const newItem: RevisionItem = {
        id: makeId('item'),
        title: payload.title.trim(),
        chapter: payload.chapter.trim(),
        notes: payload.notes.trim(),
        currentStage: 'J0',
        nextReviewDate: targetDate,
        status: targetDate <= today ? 'due' : 'upcoming',
        subItems: (payload.subItems ?? [])
          .map((t) => t.trim())
          .filter(Boolean)
          .map((title) => ({ id: makeId('sub'), title, done: false })),
      };
      setState((prev) => ({
        ...prev,
        sheets: prev.sheets.map((s) =>
          s.id === sheetId
            ? { ...s, items: [...s.items, newItem], updatedAt: today }
            : s
        ),
      }));
    },
    []
  );

  const addSubItem = useCallback((sheetId: string, itemId: string, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      sheets: prev.sheets.map((s) =>
        s.id === sheetId
          ? {
              ...s,
              updatedAt: toIsoDate(),
              items: s.items.map((item) =>
                item.id === itemId
                  ? {
                      ...item,
                      subItems: [
                        ...(item.subItems ?? []),
                        { id: makeId('sub'), title: clean, done: false },
                      ],
                    }
                  : item
              ),
            }
          : s
      ),
    }));
  }, []);

  const toggleSubItem = useCallback((sheetId: string, itemId: string, subItemId: string) => {
    setState((prev) => ({
      ...prev,
      sheets: prev.sheets.map((s) =>
        s.id === sheetId
          ? {
              ...s,
              updatedAt: toIsoDate(),
              items: s.items.map((item) =>
                item.id === itemId
                  ? {
                      ...item,
                      subItems: (item.subItems ?? []).map((sub) =>
                        sub.id === subItemId ? { ...sub, done: !sub.done } : sub
                      ),
                    }
                  : item
              ),
            }
          : s
      ),
    }));
  }, []);

  const deleteSubItem = useCallback((sheetId: string, itemId: string, subItemId: string) => {
    setState((prev) => ({
      ...prev,
      sheets: prev.sheets.map((s) =>
        s.id === sheetId
          ? {
              ...s,
              updatedAt: toIsoDate(),
              items: s.items.map((item) =>
                item.id === itemId
                  ? {
                      ...item,
                      subItems: (item.subItems ?? []).filter((sub) => sub.id !== subItemId),
                    }
                  : item
              ),
            }
          : s
      ),
    }));
  }, []);

  const updateItem = useCallback(
    (sheetId: string, itemId: string, patch: Partial<RevisionItem>) => {
      setState((prev) => ({
        ...prev,
        sheets: prev.sheets.map((s) =>
          s.id === sheetId
            ? {
                ...s,
                updatedAt: toIsoDate(),
                items: s.items.map((item) =>
                  item.id === itemId ? { ...item, ...patch } : item
                ),
              }
            : s
        ),
      }));
    },
    []
  );

  const moveItem = useCallback(
    (sheetId: string, itemId: string, direction: 'up' | 'down') => {
      setState((prev) => ({
        ...prev,
        sheets: prev.sheets.map((s) => {
          if (s.id !== sheetId) return s;
          const idx = s.items.findIndex((i) => i.id === itemId);
          if (idx === -1) return s;
          const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= s.items.length) return s;
          const nextItems = [...s.items];
          const [moved] = nextItems.splice(idx, 1);
          nextItems.splice(targetIdx, 0, moved);
          return { ...s, items: nextItems, updatedAt: toIsoDate() };
        }),
      }));
    },
    []
  );

  const deleteItem = useCallback((sheetId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      sheets: prev.sheets.map((s) =>
        s.id === sheetId
          ? {
              ...s,
              items: s.items.filter((i) => i.id !== itemId),
              updatedAt: toIsoDate(),
            }
          : s
      ),
      attempts: prev.attempts.filter((a) => a.itemId !== itemId),
    }));
  }, []);

  const recordReview = useCallback(
    (
      sheetId: string,
      itemId: string,
      payload: {
        score: number;
        hesitation: boolean;
        comment: string;
        reviewDate?: string;
        nextReviewDate?: string;
      }
    ) => {
      const today = toIsoDate();
      const reviewDate = payload.reviewDate || today;
      setState((prev) => {
        const sheet = prev.sheets.find((s) => s.id === sheetId);
        const item = sheet?.items.find((i) => i.id === itemId);
        if (!sheet || !item) return prev;

        const calc = computeNextRevision(
          item.currentStage,
          payload.score,
          payload.hesitation,
          reviewDate
        );
        const finalNextDate = payload.nextReviewDate || calc.nextReviewDate;

        const newAttempt: ReviewAttempt = {
          id: makeId('att'),
          itemId,
          stage: item.currentStage,
          date: reviewDate,
          score: Math.max(1, Math.min(10, Math.round(payload.score))),
          comment: payload.comment.trim(),
        };

        return {
          ...prev,
          sheets: prev.sheets.map((s) =>
            s.id === sheetId
              ? {
                  ...s,
                  updatedAt: today,
                  items: s.items.map((i) =>
                    i.id === itemId
                      ? {
                          ...i,
                          currentStage: calc.nextStage,
                          nextReviewDate: finalNextDate,
                          status: calc.status,
                          notes: payload.comment.trim() ? payload.comment.trim() : i.notes,
                        }
                      : i
                  ),
                }
              : s
          ),
          attempts: [...prev.attempts, newAttempt],
        };
      });
    },
    []
  );

  const updateReminderRule = useCallback((patch: Partial<ReminderRule>) => {
    setState((prev) => ({
      ...prev,
      reminderRule: { ...prev.reminderRule, ...patch },
    }));
  }, []);

  const addReminderLog = useCallback((log: Omit<ScheduledReminderLog, 'id'>) => {
    setState((prev) => ({
      ...prev,
      reminderLogs: [{ ...log, id: makeId('rem') }, ...prev.reminderLogs].slice(0, 30),
    }));
  }, []);

  const resetToDemo = useCallback(() => {
    const fresh = createEmptyState();
    setState(fresh);
  }, []);

  return {
    state,
    updateProfile,
    createSheet,
    updateSheetLanguage,
    deleteSheet,
    addItem,
    addSubItem,
    toggleSubItem,
    deleteSubItem,
    updateItem,
    moveItem,
    deleteItem,
    recordReview,
    updateReminderRule,
    addReminderLog,
    resetToDemo,
  };
}
