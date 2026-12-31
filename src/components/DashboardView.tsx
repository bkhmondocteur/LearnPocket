import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';
import { getUrgentReviewQueue } from '../engine/spacedRepetition';
import type { Translations } from '../i18n/translations';
import type { ReviewAttempt, RevisionItem, SubjectSheet } from '../types/learnPocket';

interface DashboardViewProps {
  sheets: SubjectSheet[];
  attempts: ReviewAttempt[];
  t: Translations;
  onStartReview: (sheet: SubjectSheet, item: RevisionItem) => void;
  onOpenSheet: (sheetId: string) => void;
  onGoToSubjects: () => void;
}

export function DashboardView({
  sheets,
  attempts,
  t,
  onStartReview,
  onOpenSheet,
  onGoToSubjects,
}: DashboardViewProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fullQueue = useMemo(
    () => getUrgentReviewQueue(sheets, attempts),
    [sheets, attempts]
  );

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fullQueue.filter((e) => {
      if (selectedSubjectId !== 'all' && e.sheet.id !== selectedSubjectId) {
        return false;
      }
      if (!q) return true;
      return (
        e.item.title.toLowerCase().includes(q) ||
        e.item.chapter.toLowerCase().includes(q) ||
        e.sheet.subjectName.toLowerCase().includes(q)
      );
    });
  }, [fullQueue, selectedSubjectId, searchQuery]);

  const stats = useMemo(() => {
    const overdue = fullQueue.filter((e) => e.daysDelta < 0).length;
    const dueToday = fullQueue.filter((e) => e.daysDelta === 0).length;
    const weak = fullQueue.filter(
      (e) => e.latestAttempt && e.latestAttempt.score < 6
    ).length;
    const mastered = sheets.reduce(
      (acc, s) => acc + s.items.filter((i) => i.status === 'mastered').length,
      0
    );
    return { overdue, dueToday, weak, mastered };
  }, [fullQueue, sheets]);

  return (
    <section className="lp-section">
      <div className="lp-section-header">
        <div>
          <h1 className="lp-h1">{t.dashboard.title}</h1>
          <p className="lp-subtitle">{t.dashboard.subtitle}</p>
        </div>
      </div>

      <div className="lp-kpi-grid">
        <div className="lp-kpi-card lp-kpi-danger">
          <div className="lp-kpi-icon">
            <Clock size={20} />
          </div>
          <div>
            <div className="lp-kpi-value">{stats.overdue}</div>
            <div className="lp-kpi-label">{t.dashboard.overdueCount}</div>
          </div>
        </div>

        <div className="lp-kpi-card lp-kpi-primary">
          <div className="lp-kpi-icon">
            <Play size={20} />
          </div>
          <div>
            <div className="lp-kpi-value">{stats.dueToday}</div>
            <div className="lp-kpi-label">{t.dashboard.dueCount}</div>
          </div>
        </div>

        <div className="lp-kpi-card lp-kpi-warning">
          <div className="lp-kpi-icon">
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="lp-kpi-value">{stats.weak}</div>
            <div className="lp-kpi-label">{t.dashboard.weakCount}</div>
          </div>
        </div>

        <div className="lp-kpi-card lp-kpi-success">
          <div className="lp-kpi-icon">
            <Sparkles size={20} />
          </div>
          <div>
            <div className="lp-kpi-value">{stats.mastered}</div>
            <div className="lp-kpi-label">{t.dashboard.masteredCount}</div>
          </div>
        </div>
      </div>

      <div className="lp-filter-bar">
        <div className="lp-filter-pills">
          <button
            type="button"
            className={`lp-pill ${selectedSubjectId === 'all' ? 'is-active' : ''}`}
            onClick={() => setSelectedSubjectId('all')}
          >
            {t.dashboard.filterAllSubjects} ({fullQueue.length})
          </button>
          {sheets.map((s) => {
            const count = fullQueue.filter((e) => e.sheet.id === s.id).length;
            return (
              <button
                key={s.id}
                type="button"
                className={`lp-pill ${selectedSubjectId === s.id ? 'is-active' : ''}`}
                onClick={() => setSelectedSubjectId(s.id)}
              >
                {s.subjectName} ({count})
              </button>
            );
          })}
        </div>

        <div className="lp-search-wrap">
          <Search size={15} className="lp-search-icon" />
          <input
            type="search"
            className="lp-input lp-search-input"
            placeholder="Rechercher une notion..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredQueue.length === 0 ? (
        <div className="lp-empty-card">
          <CheckCircle2 size={36} className="lp-text-success" />
          <p>{t.dashboard.emptyQueue}</p>
          {sheets.length === 0 && (
            <button
              type="button"
              className="lp-btn lp-btn-primary"
              onClick={onGoToSubjects}
            >
              <BookOpen size={16} />
              {t.subject.newSubject}
            </button>
          )}
        </div>
      ) : (
        <div className="lp-queue-list">
          {filteredQueue.map(({ sheet, item, daysDelta, latestAttempt }) => {
            const isOverdue = daysDelta < 0;
            const isWeak = latestAttempt !== undefined && latestAttempt.score < 6;

            return (
              <article
                key={item.id}
                className={`lp-queue-card ${isOverdue ? 'is-overdue' : ''} ${isWeak ? 'is-weak' : ''}`}
                dir={sheet.language === 'ar' ? 'rtl' : 'ltr'}
              >
                <div className="lp-queue-main">
                  <div className="lp-queue-badges">
                    <button
                      type="button"
                      className="lp-badge lp-badge-subject"
                      onClick={() => onOpenSheet(sheet.id)}
                    >
                      {sheet.subjectName}
                    </button>
                    <span className="lp-badge lp-badge-stage">
                      {t.stages[item.currentStage]}
                    </span>
                    {isOverdue ? (
                      <span className="lp-badge lp-badge-danger">
                        {t.dashboard.overdueBadge} ({Math.abs(daysDelta)}j)
                      </span>
                    ) : daysDelta === 0 ? (
                      <span className="lp-badge lp-badge-primary">
                        {t.dashboard.dueTodayBadge}
                      </span>
                    ) : null}
                    {isWeak && (
                      <span className="lp-badge lp-badge-warning">
                        {t.dashboard.weakBadge}
                      </span>
                    )}
                  </div>

                  <h3 className="lp-queue-title">{item.title}</h3>
                  <div className="lp-queue-meta">
                    <span>{item.chapter}</span>
                    <span>•</span>
                    <span>
                      {latestAttempt
                        ? `${t.dashboard.lastScore}: ${latestAttempt.score}/10`
                        : t.dashboard.noScoreYet}
                    </span>
                  </div>
                  {item.subItems && item.subItems.length > 0 && (
                    <ul className="lp-modal-subitems">
                      {item.subItems.map((sub) => (
                        <li key={sub.id} className={sub.done ? 'is-done' : ''}>
                          {sub.done ? '✓' : '○'} {sub.title}
                        </li>
                      ))}
                    </ul>
                  )}
                  {item.notes && <p className="lp-queue-notes">{item.notes}</p>}
                </div>

                <div className="lp-queue-actions">
                  <button
                    type="button"
                    className="lp-btn lp-btn-primary"
                    onClick={() => onStartReview(sheet, item)}
                  >
                    {t.dashboard.reviewNow}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
