import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FileDown,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  buildStageSchedule,
  getItemAttempts,
  getItemTrend,
  getSheetAverageScore,
  toIsoDate,
} from '../engine/spacedRepetition';
import { TRANSLATIONS, type Translations } from '../i18n/translations';
import { isoToDisplayDate } from '../utils/dateFormat';
import { DateInputFR } from './DateInputFR';
import type {
  LanguageCode,
  ReviewAttempt,
  RevisionItem,
  StudentProfile,
  SubjectSheet,
} from '../types/learnPocket';

interface SubjectSheetViewProps {
  profile: StudentProfile;
  sheets: SubjectSheet[];
  activeSheetId: string;
  attempts: ReviewAttempt[];
  t: Translations;
  onSelectSheet: (sheetId: string) => void;
  onCreateSheet: (subjectName: string, language: LanguageCode) => void;
  onDeleteSheet: (sheetId: string, sheetName: string) => void;
  onUpdateSheetLanguage: (sheetId: string, language: LanguageCode) => void;
  onAddItem: (
    sheetId: string,
    payload: { title: string; chapter: string; notes: string; nextReviewDate?: string }
  ) => void;
  onAddSubItem: (sheetId: string, itemId: string, title: string) => void;
  onToggleSubItem: (sheetId: string, itemId: string, subItemId: string) => void;
  onDeleteSubItem: (sheetId: string, itemId: string, subItemId: string) => void;
  onMoveItem: (sheetId: string, itemId: string, direction: 'up' | 'down') => void;
  onDeleteItem: (sheetId: string, itemId: string, itemTitle: string) => void;
  onStartReview: (sheet: SubjectSheet, item: RevisionItem) => void;
  onGoToPdf: (sheetId: string) => void;
}

export function SubjectSheetView({
  profile,
  sheets,
  activeSheetId,
  attempts,
  t,
  onSelectSheet,
  onCreateSheet,
  onDeleteSheet,
  onUpdateSheetLanguage,
  onAddItem,
  onAddSubItem,
  onToggleSubItem,
  onDeleteSubItem,
  onMoveItem,
  onDeleteItem,
  onStartReview,
  onGoToPdf,
}: SubjectSheetViewProps) {
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectLang, setNewSubjectLang] = useState<LanguageCode>(profile.defaultLanguage);
  const [showNewSubject, setShowNewSubject] = useState(sheets.length === 0);

  const [itemTitle, setItemTitle] = useState('');
  const [itemChapter, setItemChapter] = useState('');
  const [itemNotes, setItemNotes] = useState('');
  const [itemDate, setItemDate] = useState(() => toIsoDate());
  const [itemTitleError, setItemTitleError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [subDrafts, setSubDrafts] = useState<Record<string, string>>({});
  const [openSubInputId, setOpenSubInputId] = useState<string | null>(null);

  const activeSheet = sheets.find((s) => s.id === activeSheetId) ?? sheets[0];
  const sheetT = activeSheet ? TRANSLATIONS[activeSheet.language] : t;
  const isRtl = activeSheet?.language === 'ar';

  const avgScore = activeSheet ? getSheetAverageScore(activeSheet, attempts) : null;

  const handleCreateSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    onCreateSheet(newSubjectName, newSubjectLang);
    setNewSubjectName('');
    setShowNewSubject(false);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSheet) return;
    if (!itemTitle.trim()) {
      setItemTitleError('Veuillez saisir le nom de la notion.');
      return;
    }
    setItemTitleError('');
    onAddItem(activeSheet.id, {
      title: itemTitle,
      chapter: itemChapter || 'Général',
      notes: itemNotes,
      nextReviewDate: itemDate || toIsoDate(),
    });
    setItemTitle('');
    setItemChapter('');
    setItemNotes('');
    setItemDate(toIsoDate());
  };

  const handleAddSubItem = (e: React.FormEvent, itemId: string) => {
    e.preventDefault();
    if (!activeSheet) return;
    const text = subDrafts[itemId] ?? '';
    if (!text.trim()) return;
    onAddSubItem(activeSheet.id, itemId, text);
    setSubDrafts((prev) => ({ ...prev, [itemId]: '' }));
  };

  return (
    <section className="lp-section">
      <div className="lp-sheet-toolbar">
        <div className="lp-sheet-tabs" role="tablist" aria-label={t.subject.selectSubject}>
          {sheets.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === activeSheet?.id}
              className={`lp-pill ${s.id === activeSheet?.id ? 'is-active' : ''}`}
              onClick={() => onSelectSheet(s.id)}
            >
              <span>{s.subjectName}</span>
              <span className="lp-pill-lang">{s.language.toUpperCase()}</span>
            </button>
          ))}
          <button
            type="button"
            className="lp-pill lp-pill-add"
            onClick={() => setShowNewSubject((v) => !v)}
          >
            <Plus size={14} />
            {t.subject.newSubject}
          </button>
        </div>

        {activeSheet && (
          <div className="lp-sheet-toolbar-actions">
            <label className="lp-inline-select">
              <span>{t.subject.sheetLanguage}:</span>
              <select
                className="lp-select"
                value={activeSheet.language}
                onChange={(e) =>
                  onUpdateSheetLanguage(activeSheet.id, e.target.value as LanguageCode)
                }
              >
                <option value="fr">FR</option>
                <option value="en">EN</option>
                <option value="ar">AR (RTL)</option>
              </select>
            </label>

            <button
              type="button"
              className="lp-btn lp-btn-secondary"
              onClick={() => onGoToPdf(activeSheet.id)}
            >
              <FileDown size={16} />
              {t.subject.exportPdfBtn}
            </button>

            <button
              type="button"
              className="lp-icon-btn lp-icon-danger"
              onClick={() => onDeleteSheet(activeSheet.id, activeSheet.subjectName)}
              title={t.subject.deleteItem}
              aria-label={t.subject.deleteItem}
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>

      {showNewSubject && (
        <form className="lp-card lp-inline-form" onSubmit={handleCreateSheet}>
          <input
            type="text"
            className="lp-input"
            placeholder={t.subject.subjectNamePlaceholder}
            value={newSubjectName}
            onChange={(e) => setNewSubjectName(e.target.value)}
            required
          />
          <select
            className="lp-select"
            value={newSubjectLang}
            onChange={(e) => setNewSubjectLang(e.target.value as LanguageCode)}
          >
            <option value="fr">{t.languages.fr}</option>
            <option value="en">{t.languages.en}</option>
            <option value="ar">{t.languages.ar}</option>
          </select>
          <button type="submit" className="lp-btn lp-btn-primary">
            {t.subject.createSheet}
          </button>
        </form>
      )}

      {activeSheet && (
        <div className="lp-sheet-container" dir={isRtl ? 'rtl' : 'ltr'}>
          {/* Strict Top-Right Header matching printed sheet identity */}
          <div className="lp-sheet-identity-bar">
            <div className="lp-sheet-identity-note">
              <strong>{sheetT.subject.strictRuleNote}</strong>
              <div className="lp-sheet-stats-row">
                <span className="lp-stat-chip">
                  {sheetT.subject.itemsCount}: <strong>{activeSheet.items.length}</strong>
                </span>
                <span className="lp-stat-chip">
                  {sheetT.subject.averageScore}:{' '}
                  <strong>{avgScore !== null ? `${avgScore}/10` : '—'}</strong>
                </span>
              </div>
            </div>

            <div className="lp-top-right-header">
              <div>
                <span>{sheetT.header.studentLabel}:</span>{' '}
                <strong>{profile.fullName}</strong>
              </div>
              <div>
                <span>{sheetT.header.termLabel}:</span>{' '}
                <strong>{profile.term}</strong>
              </div>
              <div>
                <span>{sheetT.header.subjectLabel}:</span>{' '}
                <strong>{activeSheet.subjectName}</strong>
              </div>
            </div>
          </div>

          {/* Add new notion form with visible labels */}
          <form className="lp-add-item-grid" onSubmit={handleAddItem} noValidate>
            <div className="lp-field">
              <label className="lp-label" htmlFor="new-item-title">
                {sheetT.subject.itemTitle} *
              </label>
              <input
                id="new-item-title"
                type="text"
                className={`lp-input ${itemTitleError ? 'is-invalid' : ''}`}
                placeholder={sheetT.subject.itemTitle}
                value={itemTitle}
                onChange={(e) => {
                  setItemTitle(e.target.value);
                  if (itemTitleError) setItemTitleError('');
                }}
              />
              {itemTitleError && <span className="lp-field-error">{itemTitleError}</span>}
            </div>
            <div className="lp-field">
              <label className="lp-label" htmlFor="new-item-chapter">
                {sheetT.subject.itemChapter}
              </label>
              <input
                id="new-item-chapter"
                type="text"
                className="lp-input"
                placeholder={sheetT.subject.itemChapter}
                value={itemChapter}
                onChange={(e) => setItemChapter(e.target.value)}
              />
            </div>
            <DateInputFR
              id="new-item-date"
              label={sheetT.subject.itemDate}
              value={itemDate}
              onChange={(iso) => setItemDate(iso)}
              ariaLabel={sheetT.subject.itemDate}
            />
            <div className="lp-field">
              <label className="lp-label" htmlFor="new-item-notes">
                {sheetT.subject.itemNotes}
              </label>
              <input
                id="new-item-notes"
                type="text"
                className="lp-input"
                placeholder={sheetT.subject.itemNotes}
                value={itemNotes}
                onChange={(e) => setItemNotes(e.target.value)}
              />
            </div>
            <div className="lp-add-item-submit">
              <button type="submit" className="lp-btn lp-btn-primary">
                <Plus size={16} />
                {sheetT.subject.addItem}
              </button>
            </div>
          </form>

          {activeSheet.items.length > 0 && (
            <div className="lp-search-wrap">
              <Search size={15} className="lp-search-icon" />
              <input
                type="search"
                className="lp-input lp-search-input"
                placeholder="Filtrer les notions, chapitres ou sous-items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          )}

          {/* Items Table — NO "Matière" column to maximize Notion & Observations */}
          {activeSheet.items.length === 0 ? (
            <div className="lp-empty-card">
              <p>{sheetT.subject.noItems}</p>
            </div>
          ) : (
            <div className="lp-table-wrap">
              <table className="lp-table">
                <thead>
                  <tr>
                    <th className="lp-col-idx">#</th>
                    <th className="lp-col-notion">{sheetT.subject.itemTitle}</th>
                    <th className="lp-col-stage">{sheetT.subject.stage}</th>
                    <th className="lp-col-date">{sheetT.subject.nextDate}</th>
                    <th className="lp-col-trend">{sheetT.subject.trend}</th>
                    <th className="lp-col-history">{sheetT.subject.history}</th>
                    <th className="lp-col-obs">{sheetT.subject.itemNotes}</th>
                    <th className="lp-col-actions">{sheetT.subject.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSheet.items
                    .filter((item) => {
                      const q = searchQuery.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        item.title.toLowerCase().includes(q) ||
                        item.chapter.toLowerCase().includes(q) ||
                        item.notes.toLowerCase().includes(q) ||
                        (item.subItems ?? []).some((s) => s.title.toLowerCase().includes(q))
                      );
                    })
                    .map((item, idx) => {
                    const itemAttempts = getItemAttempts(item.id, attempts);
                    const trend = getItemTrend(item.id, attempts);

                    return (
                      <tr key={item.id}>
                        <td className="lp-col-idx">{idx + 1}</td>
                        <td className="lp-col-notion">
                          <div className="lp-notion-title">{item.title}</div>
                          <div className="lp-notion-chapter">{item.chapter}</div>
                          <div className="lp-stage-timeline" aria-label="Calendrier des paliers J0 à J+60">
                            {buildStageSchedule(item, attempts).map((node) => {
                              const shortDate = isoToDisplayDate(node.plannedDate).slice(0, 5);
                              const scoreTone =
                                node.attempt && node.attempt.score < 6
                                  ? 'is-low'
                                  : node.attempt && node.attempt.score >= 8
                                    ? 'is-high'
                                    : 'is-mid';
                              const isCurrent = node.state === 'current';
                              return (
                                <button
                                  key={node.stage}
                                  type="button"
                                  onClick={() => onStartReview(activeSheet, item)}
                                  className={`lp-stage-chip is-${node.state} ${
                                    node.attempt ? scoreTone : ''
                                  }`}
                                  title={`${sheetT.stages[node.stage]} — ${isoToDisplayDate(
                                    node.plannedDate
                                  )}${
                                    node.attempt
                                      ? ` (${node.attempt.score}/10${
                                          node.attempt.comment ? ` : ${node.attempt.comment}` : ''
                                        })`
                                      : ''
                                  }`}
                                >
                                  <span className="lp-stage-chip-name">
                                    {sheetT.stages[node.stage]}
                                  </span>
                                  <span className="lp-stage-chip-meta">
                                    {node.attempt
                                      ? `${node.attempt.score}/10`
                                      : isCurrent
                                        ? `${shortDate} •`
                                        : shortDate}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {item.subItems && item.subItems.length > 0 && (
                            <ul className="lp-subitems-list">
                              {item.subItems.map((sub) => (
                                <li key={sub.id} className="lp-subitem-row">
                                  <label className="lp-subitem-check">
                                    <input
                                      type="checkbox"
                                      checked={sub.done}
                                      onChange={() =>
                                        onToggleSubItem(activeSheet.id, item.id, sub.id)
                                      }
                                    />
                                    <span className={sub.done ? 'is-done' : ''}>
                                      {sub.title}
                                    </span>
                                  </label>
                                  <button
                                    type="button"
                                    className="lp-subitem-del"
                                    onClick={() =>
                                      onDeleteSubItem(activeSheet.id, item.id, sub.id)
                                    }
                                    aria-label={sheetT.subject.deleteItem}
                                  >
                                    ×
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                          {openSubInputId === item.id ? (
                            <form
                              className="lp-subitem-form"
                              onSubmit={(e) => handleAddSubItem(e, item.id)}
                            >
                              <input
                                type="text"
                                className="lp-input lp-input-compact"
                                placeholder={sheetT.subject.addSubItemPlaceholder}
                                value={subDrafts[item.id] ?? ''}
                                onChange={(e) =>
                                  setSubDrafts((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                autoFocus
                              />
                              <button type="submit" className="lp-btn lp-btn-sm lp-btn-secondary">
                                +
                              </button>
                            </form>
                          ) : (
                            <button
                              type="button"
                              className="lp-subitem-trigger"
                              onClick={() => setOpenSubInputId(item.id)}
                            >
                              {sheetT.subject.addSubItemBtn}
                            </button>
                          )}
                        </td>
                        <td className="lp-col-stage">
                          <span className={`lp-badge lp-status-${item.status}`}>
                            {sheetT.stages[item.currentStage]}
                          </span>
                        </td>
                        <td className="lp-col-date">{isoToDisplayDate(item.nextReviewDate)}</td>
                        <td className="lp-col-trend">
                          <span className={`lp-trend lp-trend-${trend}`}>
                            {trend === 'progression' && <TrendingUp size={14} />}
                            {trend === 'relapse' && <TrendingDown size={14} />}
                            {trend === 'stagnation' && <Minus size={14} />}
                            {trend === 'new' && <Sparkles size={14} />}
                            <span>{sheetT.trends[trend]}</span>
                          </span>
                        </td>
                        <td className="lp-col-history">
                          <div className="lp-history-pills">
                            {itemAttempts.length === 0 ? (
                              <span className="lp-muted">—</span>
                            ) : (
                              itemAttempts.slice(-4).map((att) => (
                                <span
                                  key={att.id}
                                  className={`lp-mini-score ${
                                    att.score < 6
                                      ? 'is-low'
                                      : att.score >= 8
                                        ? 'is-high'
                                        : 'is-mid'
                                  }`}
                                  title={`${att.stage} (${att.date}): ${att.score}/10`}
                                >
                                  {att.score}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="lp-col-obs">{item.notes || '—'}</td>
                        <td className="lp-col-actions">
                          <div className="lp-row-actions">
                            <button
                              type="button"
                              className="lp-btn lp-btn-sm lp-btn-primary"
                              onClick={() => onStartReview(activeSheet, item)}
                            >
                              {sheetT.subject.reviewBtn}
                            </button>
                            <button
                              type="button"
                              className="lp-icon-btn"
                              disabled={idx === 0}
                              onClick={() => onMoveItem(activeSheet.id, item.id, 'up')}
                              title={sheetT.subject.moveUp}
                              aria-label={sheetT.subject.moveUp}
                            >
                              <ArrowUp size={14} />
                            </button>
                            <button
                              type="button"
                              className="lp-icon-btn"
                              disabled={idx === activeSheet.items.length - 1}
                              onClick={() => onMoveItem(activeSheet.id, item.id, 'down')}
                              title={sheetT.subject.moveDown}
                              aria-label={sheetT.subject.moveDown}
                            >
                              <ArrowDown size={14} />
                            </button>
                            <button
                              type="button"
                              className="lp-icon-btn lp-icon-danger"
                              onClick={() => onDeleteItem(activeSheet.id, item.id, item.title)}
                              title={sheetT.subject.deleteItem}
                              aria-label={sheetT.subject.deleteItem}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
