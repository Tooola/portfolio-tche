import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft, Shield, MailCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export function AdminLoginPage() {
  const { admin, needsSetup, loading, login, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Connexion CMS — FAYOMI';
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  if (!loading && needsSetup) {
    return <Navigate to="/admin/setup" replace />;
  }

  if (!loading && admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await login(email.trim(), password);
      if (result.requiresOtp && result.challengeToken) {
        setChallengeToken(result.challengeToken);
        setMaskedEmail(result.maskedEmail || 'votre adresse e-mail');
        setCooldown(60);
        toast.info('Code de vérification envoyé par e-mail.');
      } else {
        toast.success('Connexion réussie.');
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Identifiants invalides.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;
    setError('');
    setSubmitting(true);
    try {
      await verifyOtp(challengeToken, otpCode.replace(/\D/g, '').slice(0, 6));
      toast.success('Vérification 2FA réussie.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Code de vérification invalide.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!challengeToken || cooldown > 0) return;
    setError('');
    try {
      await adminApi.resendOtp(challengeToken);
      setCooldown(60);
      toast.success('Un nouveau code OTP a été envoyé.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de renvoyer le code.');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pb-24 pt-10">
      <div className="bg-hero-radial-light dark:bg-hero-radial-dark pointer-events-none absolute inset-0" />
      <div className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-35" />

      <div className="surface-card relative w-full max-w-md rounded-3xl p-6 shadow-card sm:p-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-electric dark:hover:text-cyanaccent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour au portfolio
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-white shadow-soft">
            {challengeToken ? <MailCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          </div>
          <div>
            <h1 className="font-display text-xl font-bold">
              {challengeToken ? 'Vérification 2FA (OTP)' : 'Administration CMS'}
            </h1>
            <p className="text-xs text-muted">
              {challengeToken
                ? `Code à 6 chiffres envoyé à ${maskedEmail}`
                : 'Accès réservé · Authentification JWT HTTP-only'}
            </p>
          </div>
        </div>

        {challengeToken ? (
          <form onSubmit={handleVerifyOtp} className="mt-8 space-y-5">
            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="otp-code" className="mb-1.5 block text-sm font-medium">
                Code de vérification (6 chiffres)
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="input-field text-center font-mono text-2xl font-bold tracking-[0.35em]"
              />
            </div>

            <Button type="submit" size="lg" loading={submitting} className="w-full">
              <Shield className="h-4 w-4" />
              Valider le code
            </Button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setChallengeToken(null);
                  setOtpCode('');
                  setError('');
                }}
                className="text-muted hover:text-inherit"
              >
                ← Changer de compte
              </button>
              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0}
                className="inline-flex items-center gap-1 font-medium text-electric disabled:opacity-50 dark:text-cyanaccent"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {cooldown > 0 ? `Renvoyer (${cooldown}s)` : 'Renvoyer le code'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="mt-8 space-y-5">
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
        )}
      </div>
    </div>
  );
}
