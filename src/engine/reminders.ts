import type {
  LanguageCode,
  ReminderRule,
  ReviewAttempt,
  StudentProfile,
  SubjectSheet,
} from '../types/learnPocket';
import { diffDays, getLatestAttempt, toIsoDate } from './spacedRepetition';

export const DEFAULT_REMINDER_RULE: ReminderRule = {
  enabled: true,
  digestTime: '17:30',
  channel: 'local',
  templateFr:
    'LearnPocket • {student} ({subject}) : {dueCount} notion(s) à réviser aujourd’hui ({overdueCount} en retard). Priorité : {topItem} (dernier score : {lastScore}/10).',
  templateEn:
    'LearnPocket • {student} ({subject}): {dueCount} topic(s) due today ({overdueCount} overdue). Priority: {topItem} (last score: {lastScore}/10).',
  templateAr:
    'LearnPocket • {student} ({subject}): لديك {dueCount} مفهوم(مفاهيم) للمراجعة اليوم ({overdueCount} متأخرة). الأولوية: {topItem} (آخر نقطة: {lastScore}/10).',
};

export interface SubjectDigestSummary {
  sheet: SubjectSheet;
  dueCount: number;
  overdueCount: number;
  topItemTitle: string;
  lastScoreText: string;
  message: string;
}

export function renderReminderMessage(
  rule: ReminderRule,
  language: LanguageCode,
  params: {
    student: string;
    subject: string;
    dueCount: number;
    overdueCount: number;
    topItem: string;
    lastScore: string;
  }
): string {
  const template =
    language === 'ar'
      ? rule.templateAr
      : language === 'en'
        ? rule.templateEn
        : rule.templateFr;

  return template
    .replace(/\{student\}/g, params.student)
    .replace(/\{subject\}/g, params.subject)
    .replace(/\{dueCount\}/g, String(params.dueCount))
    .replace(/\{overdueCount\}/g, String(params.overdueCount))
    .replace(/\{topItem\}/g, params.topItem)
    .replace(/\{lastScore\}/g, params.lastScore);
}

export function buildSubjectDigests(
  profile: StudentProfile,
  sheets: SubjectSheet[],
  attempts: ReviewAttempt[],
  rule: ReminderRule,
  overrideLang?: LanguageCode,
  today: string = toIsoDate()
): SubjectDigestSummary[] {
  return sheets.map((sheet) => {
    const dueItems = sheet.items.filter(
      (item) => diffDays(item.nextReviewDate, today) <= 0 || item.status === 'due' || item.status === 'reset'
    );
    const overdueItems = dueItems.filter((item) => diffDays(item.nextReviewDate, today) < 0);

    const sortedDue = [...dueItems].sort((a, b) => {
      const da = diffDays(a.nextReviewDate, today);
      const db = diffDays(b.nextReviewDate, today);
      if (da !== db) return da - db;
      const sa = getLatestAttempt(a.id, attempts)?.score ?? 5;
      const sb = getLatestAttempt(b.id, attempts)?.score ?? 5;
      return sa - sb;
    });

    const topItem = sortedDue[0] ?? sheet.items[0];
    const latest = topItem ? getLatestAttempt(topItem.id, attempts) : undefined;
    const lastScoreText = latest ? String(latest.score) : '—';
    const lang = overrideLang ?? sheet.language;

    const message = renderReminderMessage(rule, lang, {
      student: profile.fullName,
      subject: sheet.subjectName,
      dueCount: dueItems.length,
      overdueCount: overdueItems.length,
      topItem: topItem ? topItem.title : '—',
      lastScore: lastScoreText,
    });

    return {
      sheet,
      dueCount: dueItems.length,
      overdueCount: overdueItems.length,
      topItemTitle: topItem ? topItem.title : '—',
      lastScoreText,
      message,
    };
  });
}

export async function requestLocalNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export function triggerLocalNotification(title: string, body: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') return false;
  new Notification(title, {
    body,
    icon: '/favicon.svg',
  });
  return true;
}
