import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import {
  formatDateInputMask,
  isoToDisplayDate,
  parseDisplayDateToIso,
} from '../utils/dateFormat';

interface DateInputFRProps {
  id?: string;
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
  label?: string;
  errorText?: string;
  compact?: boolean;
  ariaLabel?: string;
}

/**
 * Champ de date manuel au format jj/mm/aaaa avec insertion automatique des slashs `/`
 * et validation calendaire claire sous le champ.
 */
export function DateInputFR({
  id,
  value,
  onChange,
  label,
  errorText = 'Format attendu : jj/mm/aaaa',
  compact = false,
  ariaLabel,
}: DateInputFRProps) {
  const [text, setText] = useState(() => isoToDisplayDate(value));
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const formatted = isoToDisplayDate(value);
    if (formatted && formatted !== text) {
      setText(formatted);
      setHasError(false);
    }
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = formatDateInputMask(e.target.value);
    setText(masked);

    if (masked.length === 10) {
      const iso = parseDisplayDateToIso(masked);
      if (iso) {
        setHasError(false);
        onChange(iso);
      } else {
        setHasError(true);
      }
    } else {
      setHasError(false);
    }
  };

  const handleBlur = () => {
    if (text.length === 0) {
      setText(isoToDisplayDate(value));
      setHasError(false);
      return;
    }
    const iso = parseDisplayDateToIso(text);
    if (!iso) {
      setHasError(true);
    } else {
      setHasError(false);
      onChange(iso);
    }
  };

  return (
    <div className={`lp-date-field ${compact ? 'is-compact' : ''}`}>
      {label && (
        <label className="lp-label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="lp-date-input-wrap">
        <Calendar size={14} className="lp-date-icon" />
        <input
          id={id}
          type="text"
          inputMode="numeric"
          maxLength={10}
          placeholder="jj/mm/aaaa"
          aria-label={ariaLabel ?? label ?? 'jj/mm/aaaa'}
          aria-invalid={hasError}
          className={`lp-input lp-date-input ${compact ? 'lp-input-compact' : ''} ${
            hasError ? 'is-invalid' : ''
          }`}
          value={text}
          onChange={handleInputChange}
          onBlur={handleBlur}
        />
      </div>
      {hasError && <span className="lp-field-error">{errorText}</span>}
    </div>
  );
}
