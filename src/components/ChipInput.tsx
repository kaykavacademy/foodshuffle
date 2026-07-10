import React, { useId, useState } from 'react';

export interface ChipSuggestion {
  value: string;
  label: string;
}

export interface ChipInputProps {
  label?: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  helperText?: string;
  /** Common options rendered as quick-add buttons below the input */
  suggestions?: ChipSuggestion[];
  id?: string;
}

/**
 * Free-entry chip input: type + Enter (or comma) adds a chip; Backspace on an
 * empty input removes the last chip. Optional suggestion buttons for common values.
 *
 * Contrast Self-Check Notes:
 * Light: chips use Primary (#18542a) with primary-fg text (as MultiSelect) — passes AA.
 * Dark: Primary (#7fce8f) with dark text — passes AAA.
 */
export const ChipInput: React.FC<ChipInputProps> = ({
  label,
  values,
  onChange,
  placeholder = 'Type and press Enter…',
  helperText,
  suggestions = [],
  id
}) => {
  const [draft, setDraft] = useState('');
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperId = `${inputId}-helper`;

  const add = (raw: string) => {
    const value = raw.trim();
    if (!value) return;
    if (values.some((v) => v.toLowerCase() === value.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...values, value]);
    setDraft('');
  };

  const remove = (value: string) => {
    onChange(values.filter((v) => v !== value));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(draft);
    } else if (e.key === 'Backspace' && draft === '' && values.length > 0) {
      remove(values[values.length - 1]);
    }
  };

  const remaining = suggestions.filter(
    (s) => !values.some((v) => v.toLowerCase() === s.value.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-1.5 font-sans">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-text select-none cursor-pointer">
          {label}
        </label>
      )}

      <div className="w-full flex flex-wrap gap-2 items-center rounded-lg bg-surface border border-text/25 p-2 transition-all focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25 min-h-[44px]">
        {values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 bg-primary text-primary-fg text-xs font-semibold px-2.5 py-1 rounded-md border border-primary/20"
          >
            {value}
            <button
              type="button"
              onClick={() => remove(value)}
              aria-label={`Remove ${value}`}
              className="text-primary-fg/70 hover:text-primary-fg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent rounded-sm p-0.5"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => add(draft)}
          placeholder={values.length === 0 ? placeholder : ''}
          aria-describedby={helperText ? helperId : undefined}
          className="flex-grow bg-transparent border-0 outline-none focus:ring-0 text-sm text-text p-1 min-w-[120px] placeholder-text-muted/50"
        />
      </div>

      {remaining.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label={`Common ${label || 'options'}`}>
          {remaining.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => add(s.value)}
              className="text-xs font-semibold px-2.5 py-1.5 min-h-[44px] rounded-md border border-text/20 text-text-muted hover:border-primary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              + {s.label}
            </button>
          ))}
        </div>
      )}

      {helperText && (
        <p id={helperId} className="text-xs text-text-muted">
          {helperText}
        </p>
      )}
    </div>
  );
};

ChipInput.displayName = 'ChipInput';
