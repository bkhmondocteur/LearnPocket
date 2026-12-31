import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import { computeNextRevision, toIsoDate } from '../engine/spacedRepetition';
import type { Translations } from '../i18n/translations';
import type { RevisionItem, SubjectSheet } from '../types/learnPocket';

interface ReviewModalProps {
  isOpen: boolean;
  sheet: SubjectSheet | null;
  item: RevisionItem | null;
  t: Translations;
  onClose: () => void;
  onSubmit: (payload: {
    score: number;
    hesitation: boolean;
    comment: string;
    reviewDate: string;
    nextReviewDate: string;
  }) => void;
}

export function ReviewModal({
  isOpen,
  sheet,
  item,
  t,
  onClose,
  onSubmit,
}: ReviewModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [score, setScore] = useState<number>(7);
  const [hesitation, setHesitation] = useState<boolean>(false);
  const [comment, setComment] = useState<string>('');
  const [reviewDate, setReviewDate] = useState<string>(() => toIsoDate());
  const [customNextDate, setCustomNextDate] = useState<string>('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setScore(7);
      setHesitation(false);
      setComment('');
      setReviewDate(toIsoDate());
      setCustomNextDate('');
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen, item?.id]);

  const preview = useMemo(() => {
    if (!item) return null;
    return computeNextRevision(item.currentStage, score, hesitation, reviewDate);
  }, [item, score, hesitation, reviewDate]);

  useEffect(() => {
    if (preview) {
      setCustomNextDate(preview.nextReviewDate);
    }
  }, [preview?.nextReviewDate]);

  if (!item || !sheet) {
    return <dialog ref={dialogRef} className="lp-dialog" />;
  }

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      score,
      hesitation,
      comment,
      reviewDate,
      nextReviewDate: customNextDate || preview?.nextReviewDate || reviewDate,
    });
    onClose();
  };

  const ruleText =
    preview?.ruleApplied === 'reset'
      ? t.reviewModal.ruleReset
      : preview?.ruleApplied === 'consolidated'
        ? t.reviewModal.ruleConsolidated
        : t.reviewModal.ruleStandard;

  return (
    <dialog
      ref={dialogRef}
      className="lp-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <form className="lp-dialog-card" onSubmit={handleConfirm}>
        <div className="lp-dialog-header">
          <div>
            <span className="lp-badge lp-badge-neutral">{sheet.subjectName}</span>
            <h2 className="lp-dialog-title">{t.reviewModal.title}</h2>
          </div>
          <button
            type="button"
            className="lp-icon-btn"
            onClick={onClose}
            aria-label={t.subject.cancel}
          >
            <X size={18} />
          </button>
        </div>

        <div className="lp-review-target">
          <div className="lp-review-item-title">{item.title}</div>
          <div className="lp-review-item-meta">
            <span>{item.chapter}</span>
            <span>•</span>
            <span>
              {t.reviewModal.currentStage} : <strong>{t.stages[item.currentStage]}</strong>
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
        </div>

        <div className="lp-field">
          <label className="lp-label" htmlFor="review-date">
            {t.reviewModal.reviewDateLabel}
          </label>
          <input
            id="review-date"
            type="date"
            className="lp-input"
            value={reviewDate}
            onChange={(e) => setReviewDate(e.target.value || toIsoDate())}
          />
        </div>

        <div className="lp-field">
          <label className="lp-label">{t.reviewModal.scoreLabel}</label>
          <div className="lp-score-grid" role="radiogroup" aria-label={t.reviewModal.scoreLabel}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
              const tone = n < 6 ? 'low' : n <= 7 ? 'mid' : 'high';
              const active = score === n;
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setScore(n)}
                  className={`lp-score-btn lp-score-${tone} ${active ? 'is-selected' : ''}`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>

        <label className="lp-checkbox-row">
          <input
            type="checkbox"
            checked={hesitation}
            onChange={(e) => setHesitation(e.target.checked)}
          />
          <span>{t.reviewModal.hesitationLabel}</span>
        </label>

        <div className="lp-field">
          <label className="lp-label" htmlFor="review-comment">
            {t.reviewModal.commentLabel}
          </label>
          <textarea
            id="review-comment"
            className="lp-input lp-textarea"
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t.reviewModal.commentPlaceholder}
          />
        </div>

        {preview && (
          <div className={`lp-preview-box lp-preview-${preview.ruleApplied}`}>
            <div className="lp-preview-head">
              {preview.ruleApplied === 'reset' ? (
                <RotateCcw size={16} />
              ) : preview.ruleApplied === 'consolidated' ? (
                <Sparkles size={16} />
              ) : (
                <CheckCircle2 size={16} />
              )}
              <span>{t.reviewModal.previewTitle}</span>
            </div>
            <div className="lp-preview-rule">{ruleText}</div>
            <div className="lp-preview-dates">
              <span>
                {t.reviewModal.previewNextStage} : <strong>{t.stages[preview.nextStage]}</strong>
              </span>
              <label className="lp-preview-date-pill">
                <Calendar size={14} />
                <span>{t.reviewModal.previewNextDate} :</span>
                <input
                  type="date"
                  className="lp-input lp-input-compact"
                  value={customNextDate}
                  onChange={(e) => setCustomNextDate(e.target.value)}
                />
              </label>
            </div>
          </div>
        )}

        <div className="lp-dialog-actions">
          <button type="button" className="lp-btn lp-btn-ghost" onClick={onClose}>
            {t.subject.cancel}
          </button>
          <button type="submit" className="lp-btn lp-btn-primary">
            {t.reviewModal.confirmBtn}
          </button>
        </div>
      </form>
    </dialog>
  );
}
