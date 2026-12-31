import { useState } from 'react';
import { Check, RotateCcw, User } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { LanguageCode, StudentProfile } from '../types/learnPocket';

interface ProfileSettingsViewProps {
  profile: StudentProfile;
  t: Translations;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onResetDemo: () => void;
}

export function ProfileSettingsView({
  profile,
  t,
  onUpdateProfile,
  onResetDemo,
}: ProfileSettingsViewProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [term, setTerm] = useState(profile.term);
  const [defaultLanguage, setDefaultLanguage] = useState<LanguageCode>(
    profile.defaultLanguage
  );
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      fullName: fullName.trim() || profile.fullName,
      term: term.trim() || profile.term,
      defaultLanguage,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <section className="lp-section">
      <div className="lp-section-header">
        <div>
          <h1 className="lp-h1">{t.profile.title}</h1>
        </div>
      </div>

      <form className="lp-card lp-profile-card" onSubmit={handleSubmit}>
        <div className="lp-field">
          <label className="lp-label" htmlFor="profile-name">
            <User size={14} /> {t.profile.fullName}
          </label>
          <input
            id="profile-name"
            type="text"
            className="lp-input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        <div className="lp-field">
          <label className="lp-label" htmlFor="profile-term">
            {t.profile.term}
          </label>
          <input
            id="profile-term"
            type="text"
            className="lp-input"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            required
          />
        </div>

        <div className="lp-field">
          <label className="lp-label" htmlFor="profile-lang">
            {t.profile.defaultLanguage}
          </label>
          <select
            id="profile-lang"
            className="lp-select"
            value={defaultLanguage}
            onChange={(e) => setDefaultLanguage(e.target.value as LanguageCode)}
          >
            <option value="fr">{t.languages.fr}</option>
            <option value="en">{t.languages.en}</option>
            <option value="ar">{t.languages.ar}</option>
          </select>
        </div>

        <div className="lp-profile-actions">
          <button type="submit" className="lp-btn lp-btn-primary">
            {saved ? <Check size={16} /> : null}
            {saved ? t.profile.saved : t.profile.save}
          </button>

          <button
            type="button"
            className="lp-btn lp-btn-ghost"
            onClick={onResetDemo}
          >
            <RotateCcw size={16} />
            {t.profile.resetDemo}
          </button>
        </div>
      </form>
    </section>
  );
}
