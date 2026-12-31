export type LanguageCode = 'fr' | 'en' | 'ar';

export type RevisionStage =
  | 'J0'
  | 'J+1'
  | 'J+3'
  | 'J+7'
  | 'J+14'
  | 'J+30'
  | 'J+60';

export type RevisionStatus = 'due' | 'upcoming' | 'mastered' | 'reset';

export type ReminderChannel = 'local' | 'sms' | 'email';

export type TrendDirection = 'progression' | 'stagnation' | 'relapse' | 'new';

export interface StudentProfile {
  id: string;
  fullName: string;
  term: string;
  defaultLanguage: LanguageCode;
}

export interface RevisionSubItem {
  id: string;
  title: string;
  done: boolean;
}

export interface RevisionItem {
  id: string;
  title: string;
  chapter: string;
  notes: string;
  currentStage: RevisionStage;
  nextReviewDate: string; // YYYY-MM-DD
  status: RevisionStatus;
  subItems?: RevisionSubItem[];
}

export interface SubjectSheet {
  id: string;
  studentId: string;
  subjectName: string;
  language: LanguageCode;
  items: RevisionItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ReviewAttempt {
  id: string;
  itemId: string;
  stage: RevisionStage;
  date: string; // YYYY-MM-DD
  score: number; // integer 1..10
  comment: string;
}

export interface ReminderRule {
  enabled: boolean;
  digestTime: string; // HH:mm e.g. "08:00"
  channel: ReminderChannel;
  templateFr: string;
  templateEn: string;
  templateAr: string;
}

export interface ScheduledReminderLog {
  id: string;
  scheduledFor: string;
  channel: ReminderChannel;
  language: LanguageCode;
  subjectName: string;
  message: string;
  status: 'scheduled' | 'sent' | 'dismissed';
}

export interface LearnPocketState {
  profile: StudentProfile;
  sheets: SubjectSheet[];
  attempts: ReviewAttempt[];
  reminderRule: ReminderRule;
  reminderLogs: ScheduledReminderLog[];
}
