import { ArrowDown, ArrowRight, Database, Cpu, ShieldCheck, Monitor } from 'lucide-react';
import type { ArchitectureLayer } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { cn } from '../../utils/helpers';

const LAYER_ICONS = [Monitor, ShieldCheck, Cpu, Database];

const ACCENT_STYLES: Record<string, string> = {
  slate: 'border-slate-400/25 bg-slate-500/[0.06]',
  blue: 'border-blue-500/30 bg-blue-500/[0.08]',
  cyan: 'border-cyanaccent/35 bg-cyanaccent/[0.08]',
  indigo: 'border-indigo-400/30 bg-indigo-500/[0.08]',
};

export function OpenAIArchitectureDiagram({ layers }: { layers: ArchitectureLayer[] }) {
  const { lang } = useLanguage();
  if (!layers || layers.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-theme bg-[#071426] p-4 text-slate-100 sm:p-8">
      <div className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -right-24 top-0 h-64 w-64 rounded-full bg-[#2563EB]/20 blur-3xl" />

      <div className="relative mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyanaccent">
            {lang === 'en' ? 'Logical Architecture Diagram' : 'Schéma d’architecture logique'}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold text-white">
            {lang === 'en'
              ? 'Analytics processing & AI orchestration flow'
              : 'Flux de traitement analytique & orchestration IA'}
          </h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-slate-300">
          {lang === 'en' ? 'Decoupled REST architecture' : 'Architecture découplée REST'}
        </span>
      </div>

      <div className="relative flex flex-col gap-3">
        {layers.map((layer, idx) => {
          const Icon = LAYER_ICONS[idx % LAYER_ICONS.length];
          return (
            <div key={layer.id}>
              <div
                className={cn(
                  'rounded-xl border p-4 backdrop-blur-sm transition hover:border-cyanaccent/50 sm:p-5',
                  ACCENT_STYLES[layer.accent || 'blue'],
                )}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-cyanaccent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-display text-base font-bold text-white">{layer.label}</p>
                      {layer.subtitle && (
                        <p className="text-xs text-slate-300/80">{layer.subtitle}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {layer.items.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#05080F]/60 px-3 py-1.5 text-xs font-medium text-slate-100"
                      >
                        <ArrowRight className="h-3 w-3 text-cyanaccent/80" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {idx < layers.length - 1 && (
                <div className="flex justify-center py-1">
                  <div className="flex flex-col items-center text-cyanaccent/70">
                    <span className="h-2.5 w-px bg-cyanaccent/40" />
                    <ArrowDown className="h-4 w-4" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
