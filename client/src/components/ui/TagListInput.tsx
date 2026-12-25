import { useState, type KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';

export function TagListInput({
  label,
  values,
  onChange,
  placeholder = 'Ajouter un élément et appuyer sur Entrée',
  helperText,
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  helperText?: string;
}) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!values.includes(clean)) {
      onChange([...values, clean]);
    }
    setDraft('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="input-field flex-1"
        />
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1 rounded-xl border border-theme bg-[var(--bg-secondary)] px-3.5 py-2 text-sm font-medium transition hover:border-electric/50 hover:text-electric dark:hover:text-cyanaccent"
        >
          <Plus className="h-4 w-4" /> Ajouter
        </button>
      </div>
      {helperText && <p className="text-xs text-muted">{helperText}</p>}
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-theme bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-electric dark:text-cyanaccent"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(values.filter((_, i) => i !== idx))}
                aria-label={`Retirer ${item}`}
                className="rounded hover:text-rose-500"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
