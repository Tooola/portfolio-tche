import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export function AdminLoginPage() {
  const { admin, needsSetup, loading, login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Connexion CMS — FAYOMI';
  }, []);

  if (!loading && needsSetup) {
    return <Navigate to="/admin/setup" replace />;
  }

  if (!loading && admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success('Connexion réussie.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Identifiants invalides.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="bg-hero-radial-light dark:bg-hero-radial-dark pointer-events-none absolute inset-0" />
      <div className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-35" />

      <div className="surface-card relative w-full max-w-md rounded-3xl p-8 shadow-card sm:p-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-electric dark:hover:text-cyanaccent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour au portfolio
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-white shadow-soft">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold">Administration CMS</h1>
            <p className="text-xs text-muted">Accès réservé · Authentification JWT HTTP-only</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium">
              Adresse e-mail
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@domaine.com"
              className="input-field"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="admin-password" className="text-sm font-medium">
                Mot de passe
              </label>
              <Link
                to="/admin/forgot-password"
                className="text-xs font-medium text-electric hover:underline dark:text-cyanaccent"
              >
                Mot de passe oublié ?
              </Link>
            </div>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className="input-field"
            />
          </div>

          <Button type="submit" size="lg" loading={submitting} className="w-full">
            <Shield className="h-4 w-4" />
            Se connecter
          </Button>
        </form>
      </div>
    </div>
  );
}
