import { useMemo, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { AlertTriangle, BookOpen, FileDown, Layers, Printer } from 'lucide-react';
import { buildPdfFilename, paginateForTwoPages } from '../engine/pdfPagination';
import { getLatestAttempt } from '../engine/spacedRepetition';
import { TRANSLATIONS, type Translations } from '../i18n/translations';
import type {
  LanguageCode,
  ReviewAttempt,
  RevisionItem,
  StudentProfile,
  SubjectSheet,
} from '../types/learnPocket';

interface PdfExportViewProps {
  profile: StudentProfile;
  sheets: SubjectSheet[];
  attempts: ReviewAttempt[];
  initialSheetId: string;
  t: Translations;
  onGoToSubjects: () => void;
}

export function PdfExportView({
  profile,
  sheets,
  attempts,
  initialSheetId,
  t,
  onGoToSubjects,
}: PdfExportViewProps) {
  const [selectedSheetId, setSelectedSheetId] = useState(initialSheetId);
  const activeSheet = sheets.find((s) => s.id === selectedSheetId) ?? sheets[0];

  const [exportLang, setExportLang] = useState<LanguageCode>(
    activeSheet?.language ?? profile.defaultLanguage
  );
  const [compactMode, setCompactMode] = useState(false);
  const [activeLot, setActiveLot] = useState<1 | 2>(1);
  const [isGenerating, setIsGenerating] = useState(false);

  const page1Ref = useRef<HTMLDivElement>(null);
  const page2Ref = useRef<HTMLDivElement>(null);

  const pdfT = TRANSLATIONS[exportLang];
  const isRtl = exportLang === 'ar';

  const lot1Pagination = useMemo(
    () => paginateForTwoPages(activeSheet?.items ?? [], compactMode),
    [activeSheet?.items, compactMode]
  );

  const lot2Pagination = useMemo(
    () => paginateForTwoPages(lot1Pagination.overflowItems, compactMode),
    [lot1Pagination.overflowItems, compactMode]
  );

  const currentPagination = activeLot === 2 && lot1Pagination.exceedsTwoPages
    ? lot2Pagination
    : lot1Pagination;

  const handleSelectSheet = (id: string) => {
    setSelectedSheetId(id);
    const next = sheets.find((s) => s.id === id);
    if (next) setExportLang(next.language);
    setActiveLot(1);
  };

  const handleDownloadPdf = async () => {
    if (!activeSheet || !page1Ref.current || !page2Ref.current) return;
    setIsGenerating(true);
    try {
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const captureOptions = {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      };

      const canvas1 = await html2canvas(page1Ref.current, captureOptions);
      const img1 = canvas1.toDataURL('image/png');
      pdf.addImage(img1, 'PNG', 0, 0, 297, 210);

      pdf.addPage('a4', 'landscape');
      const canvas2 = await html2canvas(page2Ref.current, captureOptions);
      const img2 = canvas2.toDataURL('image/png');
      pdf.addImage(img2, 'PNG', 0, 0, 297, 210);

      const filename = buildPdfFilename(activeSheet.subjectName, exportLang);
      pdf.save(filename);
    } finally {
      setIsGenerating(false);
    }
  };

  const renderPageHeader = (pageNumber: 1 | 2) => (
    <div className="lp-pdf-header">
      <div className="lp-pdf-brand-wrap">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="LearnPocket"
          className="lp-pdf-logo"
        />
        <div className="lp-pdf-brand">
          <strong>LearnPocket</strong>
          <span>
            {pageNumber === 1 ? pdfT.pdf.page1Title : pdfT.pdf.page2Title}
          </span>
        </div>
      </div>
      {/* Mandatory top-right student/term/subject block */}
      <div className="lp-pdf-topright">
        <div>
          <span>{pdfT.header.studentLabel}:</span> <strong>{profile.fullName}</strong>
        </div>
        <div>
          <span>{pdfT.header.termLabel}:</span> <strong>{profile.term}</strong>
        </div>
        <div>
          <span>{pdfT.header.subjectLabel}:</span> <strong>{activeSheet?.subjectName}</strong>
        </div>
      </div>
    </div>
  );

  const renderItemsTable = (items: RevisionItem[], startIndex: number) => (
    <table className="lp-pdf-table">
      <thead>
        <tr>
          <th className="lp-pdf-col-idx">{pdfT.pdf.colIndex}</th>
          <th className="lp-pdf-col-notion">{pdfT.pdf.colNotion}</th>
          <th className="lp-pdf-col-chapter">{pdfT.pdf.colChapter}</th>
          <th className="lp-pdf-col-stage">{pdfT.pdf.colStage}</th>
          <th className="lp-pdf-col-score">{pdfT.pdf.colScore}</th>
          <th className="lp-pdf-col-date">{pdfT.pdf.colNextDate}</th>
          <th className="lp-pdf-col-obs">{pdfT.pdf.colObs}</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, i) => {
          const latest = getLatestAttempt(item.id, attempts);
          return (
            <tr key={item.id}>
              <td className="lp-pdf-col-idx">{startIndex + i + 1}</td>
              <td className="lp-pdf-col-notion">
                <strong>{item.title}</strong>
                {item.subItems && item.subItems.length > 0 && (
                  <ul className="lp-pdf-subitems">
                    {item.subItems.map((sub) => (
                      <li key={sub.id}>
                        {sub.done ? '☑' : '☐'} {sub.title}
                      </li>
                    ))}
                  </ul>
                )}
              </td>
              <td className="lp-pdf-col-chapter">{item.chapter}</td>
              <td className="lp-pdf-col-stage">{pdfT.stages[item.currentStage]}</td>
              <td className="lp-pdf-col-score">
                {latest ? `${latest.score}/10` : '___/10'}
              </td>
              <td className="lp-pdf-col-date">{item.nextReviewDate}</td>
              <td className="lp-pdf-col-obs">{item.notes}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  if (!activeSheet) {
    return (
      <section className="lp-section">
        <div className="lp-empty-card">
          <FileDown size={36} />
          <p>{t.subject.noItems}</p>
          <button
            type="button"
            className="lp-btn lp-btn-primary"
            onClick={onGoToSubjects}
          >
            <BookOpen size={16} />
            {t.subject.newSubject}
          </button>
        </div>
      </section>
    );
  }

  const baseOffset =
    activeLot === 2 && lot1Pagination.exceedsTwoPages
      ? lot1Pagination.totalCapacity
      : 0;

  return (
    <section className="lp-section">
      <div className="lp-section-header lp-no-print">
        <div>
          <h1 className="lp-h1">{t.pdf.title}</h1>
          <p className="lp-subtitle">{t.pdf.subtitle}</p>
        </div>
        <div className="lp-pdf-actions">
          <button
            type="button"
            className="lp-btn lp-btn-secondary"
            onClick={() => window.print()}
          >
            <Printer size={16} />
            {t.pdf.printDuplex}
          </button>
          <button
            type="button"
            className="lp-btn lp-btn-primary"
            disabled={isGenerating}
            onClick={handleDownloadPdf}
          >
            <FileDown size={16} />
            {isGenerating
              ? t.pdf.generating
              : `${t.pdf.downloadPdf} (${buildPdfFilename(activeSheet.subjectName, exportLang)})`}
          </button>
        </div>
      </div>

      <div className="lp-card lp-pdf-controls lp-no-print">
        <label className="lp-field-inline">
          <span>{t.pdf.selectSheet}</span>
          <select
            className="lp-select"
            value={activeSheet.id}
            onChange={(e) => handleSelectSheet(e.target.value)}
          >
            {sheets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.subjectName} ({s.items.length})
              </option>
            ))}
          </select>
        </label>

        <label className="lp-field-inline">
          <span>{t.pdf.exportLanguage}</span>
          <select
            className="lp-select"
            value={exportLang}
            onChange={(e) => setExportLang(e.target.value as LanguageCode)}
          >
            <option value="fr">{t.languages.fr}</option>
            <option value="en">{t.languages.en}</option>
            <option value="ar">{t.languages.ar}</option>
          </select>
        </label>

        <label className="lp-checkbox-row">
          <input
            type="checkbox"
            checked={compactMode}
            onChange={(e) => setCompactMode(e.target.checked)}
          />
          <span>{t.pdf.compactMode}</span>
        </label>

        <span className="lp-stat-chip">
          {t.pdf.capacityStatus}:{' '}
          <strong>
            {activeSheet.items.length} / {lot1Pagination.totalCapacity}
          </strong>
        </span>

        {isGenerating && (
        <div className="lp-skeleton-bar lp-no-print" role="status" aria-live="polite">
          <span className="lp-spinner" />
          <span>{t.pdf.generating}</span>
        </div>
      )}

      {lot1Pagination.exceedsTwoPages && (
          <div className="lp-filter-pills">
            <button
              type="button"
              className={`lp-pill ${activeLot === 1 ? 'is-active' : ''}`}
              onClick={() => setActiveLot(1)}
            >
              <Layers size={14} /> {t.pdf.lot1}
            </button>
            <button
              type="button"
              className={`lp-pill ${activeLot === 2 ? 'is-active' : ''}`}
              onClick={() => setActiveLot(2)}
            >
              <Layers size={14} /> {t.pdf.lot2} ({lot1Pagination.overflowCount})
            </button>
          </div>
        )}
      </div>

      {isGenerating && (
        <div className="lp-skeleton-bar lp-no-print" role="status" aria-live="polite">
          <span className="lp-spinner" />
          <span>{t.pdf.generating}</span>
        </div>
      )}

      {lot1Pagination.exceedsTwoPages && (
        <div className="lp-alert lp-alert-warning lp-no-print">
          <AlertTriangle size={18} />
          <span>
            {t.pdf.overflowWarning} (+{lot1Pagination.overflowCount})
          </span>
        </div>
      )}

      {/* Strict 2-page Landscape Preview & Print Area */}
      <div className="lp-pdf-workspace" dir={isRtl ? 'rtl' : 'ltr'}>
        {/* PAGE 1 (RECTO) */}
        <div
          ref={page1Ref}
          className={`lp-pdf-page ${compactMode ? 'is-compact' : ''}`}
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          {renderPageHeader(1)}

          <div className="lp-pdf-protocol">
            <strong>{pdfT.pdf.protocolTitle} : </strong>
            <span>{pdfT.pdf.protocolText}</span>
          </div>

          <div className="lp-pdf-table-area">
            {renderItemsTable(currentPagination.page1Items, baseOffset)}
          </div>

          <div className="lp-pdf-footer">
            <span>{pdfT.pdf.continuedOnPage2}</span>
            <span>
              {pdfT.header.pageLabel} 1 / 2
            </span>
          </div>
        </div>

        {/* PAGE 2 (VERSO) */}
        <div
          ref={page2Ref}
          className={`lp-pdf-page ${compactMode ? 'is-compact' : ''}`}
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          {renderPageHeader(2)}

          <div className="lp-pdf-continuation-note">
            {pdfT.pdf.continuationFromPage1}
          </div>

          <div className="lp-pdf-table-area">
            {currentPagination.page2Items.length > 0 ? (
              renderItemsTable(
                currentPagination.page2Items,
                baseOffset + currentPagination.page1Items.length
              )
            ) : (
              <div className="lp-pdf-empty-verso">—</div>
            )}
          </div>

          <div className="lp-pdf-verso-boxes">
            <div className="lp-pdf-box">
              <div className="lp-pdf-box-title">{pdfT.pdf.legendTitle}</div>
              <div className="lp-pdf-legend-list">
                <span className="lp-legend-low">{pdfT.pdf.legendLow}</span>
                <span className="lp-legend-mid">{pdfT.pdf.legendMid}</span>
                <span className="lp-legend-high">{pdfT.pdf.legendHigh}</span>
              </div>
            </div>

            <div className="lp-pdf-box">
              <div className="lp-pdf-box-title">{pdfT.pdf.duplexTitle}</div>
              <div className="lp-pdf-duplex-text">{pdfT.pdf.duplexText}</div>
            </div>
          </div>

          <div className="lp-pdf-footer">
            <span>LearnPocket — {activeSheet.subjectName}</span>
            <span>
              {pdfT.header.pageLabel} 2 / 2
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
