import { useState } from 'react';
import { Bold, Italic, List, Heading3, Eye, Edit3 } from 'lucide-react';
import { cn } from '../../utils/helpers';

export function SimpleTextEditor({
  value,
  onChange,
  placeholder,
  rows = 6,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  label?: string;
}) {
  const [preview, setPreview] = useState(false);

  const insertFormat = (prefix: string, suffix = '') => {
    const next = value ? `${value}\n${prefix}texte${suffix}` : `${prefix}texte${suffix}`;
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-medium">{label}</label>}
      <div className="overflow-hidden rounded-xl border border-slate-300 bg-[var(--bg-primary)] dark:border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-theme px-3 py-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => insertFormat('### ')}
              className="rounded-md p-1.5 text-muted hover:bg-slate-500/10 hover:text-inherit"
              title="Sous-titre"
            >
              <Heading3 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('**', '**')}
              className="rounded-md p-1.5 text-muted hover:bg-slate-500/10 hover:text-inherit"
              title="Gras"
            >
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('*', '*')}
              className="rounded-md p-1.5 text-muted hover:bg-slate-500/10 hover:text-inherit"
              title="Italique"
            >
              <Italic className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('- ')}
              className="rounded-md p-1.5 text-muted hover:bg-slate-500/10 hover:text-inherit"
              title="Liste"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-slate-500/10 hover:text-inherit"
          >
            {preview ? (
              <>
                <Edit3 className="h-3.5 w-3.5" /> Éditer
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" /> Aperçu
              </>
            )}
          </button>
        </div>

        {preview ? (
          <div className="min-h-[120px] p-4 text-sm leading-relaxed">
            {value.trim() ? (
              <RichTextView content={value} />
            ) : (
              <p className="italic text-muted">Aucun contenu à prévisualiser.</p>
            )}
          </div>
        ) : (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={rows}
            placeholder={placeholder}
            className="w-full resize-y bg-transparent px-4 py-3 text-sm leading-relaxed focus:outline-none"
          />
        )}
      </div>
    </div>
  );
}

export function RichTextView({ content, className }: { content: string; className?: string }) {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div className={cn('space-y-3.5 leading-relaxed text-secondary-theme', className)}>
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="pt-1 text-base font-semibold text-[var(--text-primary)]">
              {trimmed.slice(4)}
            </h4>
          );
        }
        const lines = trimmed.split('\n');
        const isList = lines.every((l) => l.trim().startsWith('- '));
        if (isList) {
          return (
            <ul key={idx} className="list-disc space-y-1.5 pl-5">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {renderInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return <span key={idx}>{part}</span>;
  });
}
