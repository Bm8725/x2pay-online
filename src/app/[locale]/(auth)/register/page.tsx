// PUNE IN: src/app/[locale]/(auth)/register/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { MerchantWizard } from '@/components/auth/MerchantWizard';

const fields = [
  { key: 'name', label: 'Name', type: 'text', auto: 'name', hint: 'Your name' },
  { key: 'email', label: 'Email', type: 'email', auto: 'email', hint: 'you@example.com' },
  { key: 'password', label: 'Password', type: 'password', auto: 'new-password', hint: 'At least 6 characters' },
] as const;

export default function RegisterPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('Signup');
  const [type, setType] = useState<'user' | 'merchant'>('user');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [google, setGoogle] = useState(false);
  const [accepted, setAccepted] = useState(false);

  // daca utilizatorul da "inapoi" de la Google, oprim incarcarea
  useEffect(() => {
    const reset = () => setGoogle(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accepted) return setError(t('mustAccept'));
    setLoading(true);
    setError('');
    const body = { ...form, name: form.name.trim(), email: form.email.trim(), acceptTerms: accepted };

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(t(res.status === 409 ? 'exists' : 'failed'));
        setLoading(false);
        return;
      }

      const login = await signIn('credentials', {
        email: body.email,
        password: body.password,
        redirect: false,
      });
      router.push(login?.error ? '/login' : '/after-login');
      router.refresh();
    } catch {
      setError(t('failed'));
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh w-full flex-col bg-white pb-24 text-slate-900 md:pb-0 lg:grid lg:grid-cols-2">
      {(google || loading) && (
        <div role="status" className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-white/90 backdrop-blur-sm">
          <div aria-hidden="true" className="grid grid-cols-3 gap-1.5">
            {Array.from({ length: 9 }, (_, i) => (
              <span
                key={i}
                style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 0.15}s` }}
                className="h-4 w-4 animate-pulse rounded-sm bg-orange-600"
              />
            ))}
          </div>
          <p className="font-semibold text-slate-800">{google ? t('connecting') : t('creating')}</p>
        </div>
      )}

      <section className="flex flex-col justify-between gap-6 bg-orange-600 px-6 py-8 text-white sm:px-10 lg:p-16">
        <p className="text-2xl font-black tracking-tight">x2pay</p>
        <div>
          <h1 className="max-w-md text-3xl font-bold leading-tight sm:text-4xl lg:text-6xl">{t('create')}</h1>
          <p className="mt-4 hidden max-w-sm text-lg text-orange-100 sm:block">
            {t('slogan')}
          </p>
        </div>
        <p className="hidden text-sm text-orange-200 lg:block">x2pay.online</p>
      </section>

      <section className="flex items-start justify-center px-6 py-10 sm:px-10 lg:items-center">
        <div className="w-full max-w-sm">
          <p className="text-sm text-slate-600">
            {t('have')}{' '}
            <a href="/login" className="font-semibold text-orange-700 underline">{t('signIn')}</a>
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2">
            {(['user', 'merchant'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={type === v}
                onClick={() => setType(v)}
                className={`h-11 rounded-lg border-2 text-sm font-semibold ${type === v ? 'border-orange-600 bg-orange-600 text-white' : 'border-slate-300'}`}
              >
                {t(v)}
              </button>
            ))}
          </div>

          <label className="mt-4 flex items-start gap-3 text-sm">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-orange-600" />
            <span>
              {t("agree")}{" "}
              <a href={`/${locale}/terms`} target="_blank" className="underline">{t("terms")}</a>{", "}
              <a href={`/${locale}/privacy`} target="_blank" className="underline">{t("privacy")}</a>
            </span>
          </label>

          <button
            type="button"
            disabled={google || loading || !accepted}
            onClick={() => {
              setGoogle(true);
              signIn('google', { callbackUrl: type === 'merchant' ? `/${locale}/dashboard/settings` : '/after-login' });
            }}
            className="mt-4 disabled:opacity-50 flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {t('google')}
          </button>

          <p className="my-6 text-center text-sm text-slate-500">{t('orEmail')}</p>

          {type === 'merchant' ? (
            <MerchantWizard accepted={accepted} />
          ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            {fields.map((f) => (
              <label key={f.key} className="block text-sm font-medium">
                {t(f.key)}
                <input
                  type={f.type}
                  required
                  minLength={f.key === 'password' ? 6 : undefined}
                  autoComplete={f.auto}
                  placeholder={f.key === 'email' ? 'you@example.com' : t(f.key)}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-4 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30"
                />
              </label>
            ))}

            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-orange-600 font-semibold text-white hover:bg-orange-700 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? t('creating') : t('create')}
            </button>
          </form>
          )}
        </div>
      </section>
    </main>
  );
}