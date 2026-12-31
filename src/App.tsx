import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  FileDown,
  Globe,
  UserCog,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { PdfExportView } from './components/PdfExportView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { RemindersView } from './components/RemindersView';
import { ReviewModal } from './components/ReviewModal';
import { SubjectSheetView } from './components/SubjectSheetView';
import { TRANSLATIONS } from './i18n/translations';
import { useLearnPocketStore } from './store/useLearnPocketStore';
import type { LanguageCode, RevisionItem, SubjectSheet } from './types/learnPocket';

type ActiveTab = 'dashboard' | 'subjects' | 'reminders' | 'pdfExport' | 'settings';

export function App() {
  const {
    state,
    updateProfile,
    createSheet,
    updateSheetLanguage,
    addItem,
    addSubItem,
    toggleSubItem,
    deleteSubItem,
    moveItem,
    deleteItem,
    recordReview,
    updateReminderRule,
    addReminderLog,
    resetToDemo,
  } = useLearnPocketStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [activeSheetId, setActiveSheetId] = useState<string>(
    state.sheets[0]?.id ?? ''
  );
  const [reviewTarget, setReviewTarget] = useState<{
    sheet: SubjectSheet;
    item: RevisionItem;
  } | null>(null);

  const lang = state.profile.defaultLanguage;
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [lang, isRtl]);

  const handleOpenSheet = (sheetId: string) => {
    setActiveSheetId(sheetId);
    setActiveTab('subjects');
  };

  const handleGoToPdf = (sheetId: string) => {
    setActiveSheetId(sheetId);
    setActiveTab('pdfExport');
  };

  const handleCreateSheet = (subjectName: string, language: LanguageCode) => {
    const created = createSheet(subjectName, language);
    setActiveSheetId(created.id);
  };

  return (
    <div className="lp-app" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="lp-topbar lp-no-print">
        <div className="lp-topbar-brand">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="LearnPocket Logo"
            className="lp-logo-img"
          />
          <div>
            <div className="lp-brand-name">{t.appName}</div>
            <div className="lp-brand-tagline">{t.tagline}</div>
          </div>
        </div>

        <nav className="lp-nav" aria-label="Navigation principale">
          <button
            type="button"
            className={`lp-nav-btn ${activeTab === 'dashboard' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <CalendarCheck size={17} />
            <span>{t.nav.dashboard}</span>
          </button>

          <button
            type="button"
            className={`lp-nav-btn ${activeTab === 'subjects' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('subjects')}
          >
            <BookOpen size={17} />
            <span>{t.nav.subjects}</span>
          </button>

          <button
            type="button"
            className={`lp-nav-btn ${activeTab === 'reminders' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('reminders')}
          >
            <Bell size={17} />
            <span>{t.nav.reminders}</span>
          </button>

          <button
            type="button"
            className={`lp-nav-btn ${activeTab === 'pdfExport' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('pdfExport')}
          >
            <FileDown size={17} />
            <span>{t.nav.pdfExport}</span>
          </button>

          <button
            type="button"
            className={`lp-nav-btn ${activeTab === 'settings' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <UserCog size={17} />
            <span>{t.nav.settings}</span>
          </button>
        </nav>

        <div className="lp-topbar-right">
          <label className="lp-lang-switcher" aria-label="Langue">
            <Globe size={15} />
            <select
              className="lp-select lp-select-sm"
              value={lang}
              onChange={(e) =>
                updateProfile({ defaultLanguage: e.target.value as LanguageCode })
              }
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
            </select>
          </label>
        </div>
      </header>

      <main className="lp-main">
        {activeTab === 'dashboard' && (
          <DashboardView
            sheets={state.sheets}
            attempts={state.attempts}
            t={t}
            onStartReview={(sheet, item) => setReviewTarget({ sheet, item })}
            onOpenSheet={handleOpenSheet}
          />
        )}

        {activeTab === 'subjects' && (
          <SubjectSheetView
            profile={state.profile}
            sheets={state.sheets}
            activeSheetId={activeSheetId}
            attempts={state.attempts}
            t={t}
            onSelectSheet={setActiveSheetId}
            onCreateSheet={handleCreateSheet}
            onUpdateSheetLanguage={updateSheetLanguage}
            onAddItem={addItem}
            onAddSubItem={addSubItem}
            onToggleSubItem={toggleSubItem}
            onDeleteSubItem={deleteSubItem}
            onMoveItem={moveItem}
            onDeleteItem={deleteItem}
            onStartReview={(sheet, item) => setReviewTarget({ sheet, item })}
            onGoToPdf={handleGoToPdf}
          />
        )}

        {activeTab === 'reminders' && (
          <RemindersView
            profile={state.profile}
            sheets={state.sheets}
            attempts={state.attempts}
            rule={state.reminderRule}
            logs={state.reminderLogs}
            t={t}
            onUpdateRule={updateReminderRule}
            onAddLog={addReminderLog}
          />
        )}

        {activeTab === 'pdfExport' && (
          <PdfExportView
            profile={state.profile}
            sheets={state.sheets}
            attempts={state.attempts}
            initialSheetId={activeSheetId}
            t={t}
          />
        )}

        {activeTab === 'settings' && (
          <ProfileSettingsView
            profile={state.profile}
            t={t}
            onUpdateProfile={updateProfile}
            onResetDemo={resetToDemo}
          />
        )}
      </main>

      <ReviewModal
        isOpen={reviewTarget !== null}
        sheet={reviewTarget?.sheet ?? null}
        item={reviewTarget?.item ?? null}
        t={t}
        onClose={() => setReviewTarget(null)}
        onSubmit={(payload) => {
          if (reviewTarget) {
            recordReview(reviewTarget.sheet.id, reviewTarget.item.id, payload);
          }
        }}
      />
    </div>
  );
}

export default App;
