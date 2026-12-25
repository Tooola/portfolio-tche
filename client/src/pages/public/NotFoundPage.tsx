import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({ title: 'Page introuvable (404) — FAYOMI' });
  return (
    <div className="container-page flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-7xl font-extrabold text-electric/80 dark:text-cyanaccent/80">
        404
      </p>
      <h1 className="mt-4 font-display text-3xl font-bold">Page introuvable</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        La page que vous recherchez n’existe pas ou a été déplacée.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white shadow-soft"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l’accueil
      </Link>
    </div>
  );
}
