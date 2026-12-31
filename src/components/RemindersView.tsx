import { useMemo, useState } from 'react';
import { Bell, Check, Copy, Mail, MessageSquare, Send } from 'lucide-react';
import {
  buildSubjectDigests,
  requestLocalNotificationPermission,
  triggerLocalNotification,
} from '../engine/reminders';
import type { Translations } from '../i18n/translations';
import type {
  LanguageCode,
  ReminderChannel,
  ReminderRule,
  ReviewAttempt,
  ScheduledReminderLog,
  StudentProfile,
  SubjectSheet,
} from '../types/learnPocket';

interface RemindersViewProps {
  profile: StudentProfile;
  sheets: SubjectSheet[];
  attempts: ReviewAttempt[];
  rule: ReminderRule;
  logs: ScheduledReminderLog[];
  t: Translations;
  onUpdateRule: (patch: Partial<ReminderRule>) => void;
  onAddLog: (log: Omit<ScheduledReminderLog, 'id'>) => void;
}

export function RemindersView({
  profile,
  sheets,
  attempts,
  rule,
  logs,
  t,
  onUpdateRule,
  onAddLog,
}: RemindersViewProps) {
  const [previewLang, setPreviewLang] = useState<'sheet' | LanguageCode>('sheet');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);

  const digests = useMemo(
    () =>
      buildSubjectDigests(
        profile,
        sheets,
        attempts,
        rule,
        previewLang === 'sheet' ? undefined : previewLang
      ),
    [profile, sheets, attempts, rule, previewLang]
  );

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback not needed
    }
  };

  const handleTestNotification = async (subjectName: string, message: string, lang: LanguageCode) => {
    const perm = await requestLocalNotificationPermission();
    if (perm === 'unsupported') {
      setNotifFeedback(t.reminders.permissionUnsupported);
      return;
    }
    if (perm !== 'granted') {
      setNotifFeedback(t.reminders.permissionDenied);
      return;
    }
    const ok = triggerLocalNotification(`LearnPocket — ${subjectName}`, message);
    if (ok) {
      setNotifFeedback(null);
      onAddLog({
        scheduledFor: new Date().toLocaleTimeString(),
        channel: 'local',
        language: lang,
        subjectName,
        message,
        status: 'sent',
      });
    }
  };

  const handleLogReminder = (subjectName: string, message: string, lang: LanguageCode) => {
    onAddLog({
      scheduledFor: rule.digestTime,
      channel: rule.channel,
      language: lang,
      subjectName,
      message,
      status: 'scheduled',
    });
  };

  return (
    <section className="lp-section">
      <div className="lp-section-header">
        <div>
          <h1 className="lp-h1">{t.reminders.title}</h1>
          <p className="lp-subtitle">{t.reminders.subtitle}</p>
        </div>
      </div>

      <div className="lp-card lp-reminder-settings">
        <h2 className="lp-h2">{t.reminders.ruleSettings}</h2>
        <div className="lp-form-row">
          <label className="lp-checkbox-row">
            <input
              type="checkbox"
              checked={rule.enabled}
              onChange={(e) => onUpdateRule({ enabled: e.target.checked })}
            />
            <span>{t.reminders.enabled}</span>
          </label>

          <label className="lp-field-inline">
            <span>{t.reminders.digestTime}</span>
            <input
              type="time"
              className="lp-input"
              value={rule.digestTime}
              onChange={(e) => onUpdateRule({ digestTime: e.target.value })}
            />
          </label>

          <label className="lp-field-inline">
            <span>{t.reminders.channel}</span>
            <select
              className="lp-select"
              value={rule.channel}
              onChange={(e) => onUpdateRule({ channel: e.target.value as ReminderChannel })}
            >
              <option value="local">{t.reminders.channels.local}</option>
              <option value="sms">{t.reminders.channels.sms}</option>
              <option value="email">{t.reminders.channels.email}</option>
            </select>
          </label>
        </div>

        {notifFeedback && <div className="lp-alert lp-alert-warning">{notifFeedback}</div>}
      </div>

      <div className="lp-card">
        <div className="lp-card-header-row">
          <h2 className="lp-h2">{t.reminders.generatedMessages}</h2>
          <div className="lp-filter-pills">
            {(['sheet', 'fr', 'en', 'ar'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`lp-pill ${previewLang === mode ? 'is-active' : ''}`}
                onClick={() => setPreviewLang(mode)}
              >
                {mode === 'sheet' ? 'Auto (Fiche)' : mode.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="lp-digest-list">
          {digests.map((d) => {
            const effectiveLang = previewLang === 'sheet' ? d.sheet.language : previewLang;
            return (
              <article
                key={d.sheet.id}
                className="lp-digest-card"
                dir={effectiveLang === 'ar' ? 'rtl' : 'ltr'}
              >
                <div className="lp-digest-top">
                  <strong>{d.sheet.subjectName}</strong>
                  <span className="lp-badge lp-badge-neutral">
                    {effectiveLang.toUpperCase()} • {d.dueCount} due / {d.overdueCount} late
                  </span>
                </div>
                <p className="lp-digest-text">{d.message}</p>
                <div className="lp-digest-actions">
                  <button
                    type="button"
                    className="lp-btn lp-btn-sm lp-btn-secondary"
                    onClick={() => handleCopy(d.sheet.id, d.message)}
                  >
                    {copiedId === d.sheet.id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === d.sheet.id ? t.reminders.copied : t.reminders.copyMessage}
                  </button>
                  <button
                    type="button"
                    className="lp-btn lp-btn-sm lp-btn-primary"
                    onClick={() =>
                      handleTestNotification(d.sheet.subjectName, d.message, effectiveLang)
                    }
                  >
                    <Bell size={14} />
                    {t.reminders.sendTestNotification}
                  </button>
                  <button
                    type="button"
                    className="lp-btn lp-btn-sm lp-btn-ghost"
                    onClick={() =>
                      handleLogReminder(d.sheet.subjectName, d.message, effectiveLang)
                    }
                  >
                    {rule.channel === 'sms' ? (
                      <MessageSquare size={14} />
                    ) : rule.channel === 'email' ? (
                      <Mail size={14} />
                    ) : (
                      <Send size={14} />
                    )}
                    {t.reminders.scheduleDigest}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="lp-card">
        <h2 className="lp-h2">{t.reminders.templatesTitle}</h2>
        <div className="lp-templates-grid">
          <label className="lp-field">
            <span className="lp-label">FR</span>
            <textarea
              className="lp-input lp-textarea"
              rows={2}
              value={rule.templateFr}
              onChange={(e) => onUpdateRule({ templateFr: e.target.value })}
            />
          </label>
          <label className="lp-field">
            <span className="lp-label">EN</span>
            <textarea
              className="lp-input lp-textarea"
              rows={2}
              value={rule.templateEn}
              onChange={(e) => onUpdateRule({ templateEn: e.target.value })}
            />
          </label>
          <label className="lp-field">
            <span className="lp-label">AR (RTL)</span>
            <textarea
              className="lp-input lp-textarea"
              dir="rtl"
              rows={2}
              value={rule.templateAr}
              onChange={(e) => onUpdateRule({ templateAr: e.target.value })}
            />
          </label>
        </div>
      </div>

      <div className="lp-card">
        <h2 className="lp-h2">{t.reminders.logsTitle}</h2>
        {logs.length === 0 ? (
          <p className="lp-muted">{t.reminders.noLogs}</p>
        ) : (
          <ul className="lp-log-list">
            {logs.map((log) => (
              <li key={log.id} className="lp-log-item">
                <span className="lp-badge lp-badge-neutral">{log.scheduledFor}</span>
                <span className="lp-badge lp-badge-primary">{log.channel.toUpperCase()}</span>
                <strong>{log.subjectName}</strong>
                <span className="lp-muted">{log.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
