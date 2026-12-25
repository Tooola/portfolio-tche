import { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MediaRef } from '../../types';
import { resolveMediaUrl } from '../../utils/helpers';

export function ProjectGallery({ images, projectTitle }: { images: MediaRef[]; projectTitle: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (!images || images.length === 0) return null;

  const current = activeIndex !== null ? images[activeIndex] : null;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        {images.map((img, index) => (
          <button
            key={`${img.url}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="surface-card group overflow-hidden rounded-2xl text-left transition hover:border-electric/40"
          >
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src={resolveMediaUrl(img.url)}
                alt={img.alt || `${projectTitle} — capture ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            {img.caption && (
              <p className="border-t border-theme px-4 py-2.5 text-xs text-muted">{img.caption}</p>
            )}
          </button>
        ))}
      </div>

      {activeIndex !== null && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute right-5 top-5 rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Fermer la galerie"
          >
            <X className="h-5 w-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + images.length) % images.length);
                }}
                className="absolute bottom-6 left-1/2 z-10 -translate-x-14 rounded-full border border-white/25 bg-black/60 p-2.5 text-white backdrop-blur-sm hover:bg-white/20 sm:bottom-auto sm:left-4 sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2"
                aria-label="Image précédente"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % images.length);
                }}
                className="absolute bottom-6 right-1/2 z-10 translate-x-14 rounded-full border border-white/25 bg-black/60 p-2.5 text-white backdrop-blur-sm hover:bg-white/20 sm:bottom-auto sm:right-4 sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2"
                aria-label="Image suivante"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={resolveMediaUrl(current.url)}
              alt={current.alt || projectTitle}
              className="max-h-[80vh] w-auto rounded-xl object-contain shadow-card"
            />
            {current.caption && (
              <p className="mt-3 text-center text-sm text-slate-300">{current.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
