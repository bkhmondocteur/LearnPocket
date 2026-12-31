import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  FileDown,
  Globe,
  Moon,
  Sun,
  UserCog,
} from 'lucide-react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardView } from './components/DashboardView';
import { PdfExportView } from './components/PdfExportView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { RemindersView } from './components/RemindersView';
import { ReviewModal } from './components/ReviewModal';
import { SubjectSheetView } from './components/SubjectSheetView';
import { ToastContainer, type ToastMessage } from './components/ToastContainer';
import { TRANSLATIONS } from './i18n/translations';
import { useLearnPocketStore } from './store/useLearnPocketStore';
import type { LanguageCode, RevisionItem, SubjectSheet } from './types/learnPocket';

type ActiveTab = 'dashboard' | 'subjects' | 'reminders' | 'pdfExport' | 'settings';
type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'learnpocket.theme.v1';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function App() {
  const {
    state,
    updateProfile,
    createSheet,
    updateSheetLanguage,
    deleteSheet,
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
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const lang = state.profile.defaultLanguage;
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [lang, isRtl]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  // Raccourcis clavier Desktop : Alt+1..5 pour changer d'onglet
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      const tabMap: Record<string, ActiveTab> = {
        '1': 'dashboard',
        '2': 'subjects',
        '3': 'reminders',
        '4': 'pdfExport',
        '5': 'settings',
      };
      const target = tabMap[e.key];
      if (target) {
        e.preventDefault();
        setActiveTab(target);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const requestConfirm = useCallback(
    (opts: {
      title: string;
      message: string;
      confirmLabel: string;
      onConfirm: () => void;
    }) => {
      setConfirmState(opts);
    },
    []
  );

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
    showToast(`${created.subjectName} — ${t.subject.createSheet}`);
  };

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    shortcut: string;
    icon: JSX.Element;
  }> = [
    { id: 'dashboard', label: t.nav.dashboard, shortcut: 'Alt+1', icon: <CalendarCheck size={18} /> },
    { id: 'subjects', label: t.nav.subjects, shortcut: 'Alt+2', icon: <BookOpen size={18} /> },
    { id: 'reminders', label: t.nav.reminders, shortcut: 'Alt+3', icon: <Bell size={18} /> },
    { id: 'pdfExport', label: t.nav.pdfExport, shortcut: 'Alt+4', icon: <FileDown size={18} /> },
    { id: 'settings', label: t.nav.settings, shortcut: 'Alt+5', icon: <UserCog size={18} /> },
  ];

  return (
    <div className="lp-shell" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Sidebar Desktop / Tablette */}
      <aside className="lp-sidebar lp-no-print" aria-label="Navigation principale">
        <div className="lp-sidebar-brand">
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

        <nav className="lp-sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`lp-side-btn ${activeTab === item.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(item.id)}
              title={`${item.label} (${item.shortcut})`}
            >
              <span className="lp-side-icon">{item.icon}</span>
              <span className="lp-side-label">{item.label}</span>
              <kbd className="lp-kbd">{item.shortcut}</kbd>
            </button>
          ))}
        </nav>

        <div className="lp-sidebar-footer">
          <button
            type="button"
            className="lp-theme-toggle"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label="Basculer le thème clair/sombre"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            <span>{theme === 'light' ? 'Mode sombre' : 'Mode clair'}</span>
          </button>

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
      </aside>

      {/* Header Mobile compact */}
      <header className="lp-mobile-header lp-no-print">
        <div className="lp-topbar-brand">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="LearnPocket Logo"
            className="lp-logo-img lp-logo-sm"
          />
          <span className="lp-brand-name">{t.appName}</span>
        </div>
        <div className="lp-topbar-right">
          <button
            type="button"
            className="lp-mobile-icon-btn"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label="Thème"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <label className="lp-lang-switcher" aria-label="Langue">
            <Globe size={14} />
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

      {/* Contenu principal */}
      <main className="lp-main">
        {activeTab === 'dashboard' && (
          <DashboardView
            sheets={state.sheets}
            attempts={state.attempts}
            t={t}
            onStartReview={(sheet, item) => setReviewTarget({ sheet, item })}
            onOpenSheet={handleOpenSheet}
            onGoToSubjects={() => setActiveTab('subjects')}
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
            onDeleteSheet={(sheetId, sheetName) =>
              requestConfirm({
                title: sheetName,
                message: 'Supprimer cette fiche matière et toutes ses notions ?',
                confirmLabel: t.subject.deleteItem,
                onConfirm: () => {
                  deleteSheet(sheetId);
                  showToast(`${sheetName} supprimée`, 'info');
                },
              })
            }
            onUpdateSheetLanguage={updateSheetLanguage}
            onAddItem={(sheetId, payload) => {
              addItem(sheetId, payload);
              showToast(`${payload.title} — ${t.subject.addItem}`);
            }}
            onAddSubItem={addSubItem}
            onToggleSubItem={toggleSubItem}
            onDeleteSubItem={deleteSubItem}
            onMoveItem={moveItem}
            onDeleteItem={(sheetId, itemId, itemTitle) =>
              requestConfirm({
                title: itemTitle,
                message: 'Supprimer définitivement cette notion et son historique ?',
                confirmLabel: t.subject.deleteItem,
                onConfirm: () => {
                  deleteItem(sheetId, itemId);
                  showToast(`${itemTitle} supprimée`, 'info');
                },
              })
            }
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
            onAddLog={(log) => {
              addReminderLog(log);
              showToast(t.reminders.scheduleDigest);
            }}
          />
        )}

        {activeTab === 'pdfExport' && (
          <PdfExportView
            profile={state.profile}
            sheets={state.sheets}
            attempts={state.attempts}
            initialSheetId={activeSheetId}
            t={t}
            onGoToSubjects={() => setActiveTab('subjects')}
          />
        )}

        {activeTab === 'settings' && (
          <ProfileSettingsView
            profile={state.profile}
            t={t}
            onUpdateProfile={(patch) => {
              updateProfile(patch);
              showToast(t.profile.saved);
            }}
            onResetDemo={() =>
              requestConfirm({
                title: t.profile.resetDemo,
                message: 'Effacer toutes les matières, notions et historiques enregistrés localement ?',
                confirmLabel: t.subject.deleteItem,
                onConfirm: () => {
                  resetToDemo();
                  showToast('Données réinitialisées', 'info');
                },
              })
            }
          />
        )}
      </main>

      {/* BottomNavigationBar Mobile */}
      <nav className="lp-bottom-nav lp-no-print" aria-label="Navigation mobile">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`lp-bottom-btn ${activeTab === item.id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <ReviewModal
        isOpen={reviewTarget !== null}
        sheet={reviewTarget?.sheet ?? null}
        item={reviewTarget?.item ?? null}
        t={t}
        onClose={() => setReviewTarget(null)}
        onSubmit={(payload) => {
          if (reviewTarget) {
            recordReview(reviewTarget.sheet.id, reviewTarget.item.id, payload);
            showToast(`${reviewTarget.item.title} (${payload.score}/10)`);
          }
        }}
      />

      <ConfirmDialog
        isOpen={confirmState !== null}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? t.subject.deleteItem}
        cancelLabel={t.subject.cancel}
        onConfirm={() => {
          confirmState?.onConfirm();
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
