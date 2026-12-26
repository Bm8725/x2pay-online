'use client';

import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [type, setType] = useState<'user' | 'merchant'>('user');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    vatNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [google, setGoogle] = useState(false);

  useEffect(() => {
    const reset = () => setGoogle(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const body = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      type,
    };

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Registration failed');
        setLoading(false);
        return;
      }

      const login = await signIn('credentials', {
        email: body.email,
        password: body.password,
        redirect: false,
      });

      router.push(login?.error ? '/login' : '/');
      router.refresh();
    } catch {
      setError('Something went wrong. Try again.');
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh w-full flex-col bg-white pb-24 text-slate-900 md:pb-0 lg:grid lg:grid-cols-2">
      {(google || loading) && (
        <div role="status" className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-white/90 backdrop-blur-sm">
          <div aria-hidden="true" className="grid grid-cols-3 gap-1.5">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 0.15}s` }} className="h-4 w-4 animate-pulse rounded-sm bg-orange-600" />
            ))}
          </div>
          <p className="font-semibold text-slate-800">{google ? 'Connecting to Google' : 'Creating account'}</p>
        </div>
      )}

      <section className="flex flex-col justify-between gap-6 bg-orange-600 px-6 py-8 text-white sm:px-10 lg:p-16">
        <p className="text-2xl font-black tracking-tight">x2pay</p>
        <div>
          <h1 className="max-w-md text-3xl font-bold leading-tight sm:text-4xl lg:text-6xl">Create account</h1>
          <p className="mt-4 hidden max-w-sm text-lg text-orange-100 sm:block">See sales, temperature and alerts in one place.</p>
        </div>
        <p className="hidden text-sm text-orange-200 lg:block">x2pay.online</p>
      </section>

      <section className="flex items-start justify-center px-6 py-10 sm:px-10 lg:items-center">
        <div className="w-full max-w-sm">
          <p className="text-sm text-slate-600">
            Already have one? <a href="/login" className="font-semibold text-orange-700 underline">Sign in</a>
          </p>

          <button
            type="button"
            disabled={google || loading}
            onClick={() => { setGoogle(true); signIn('google', { callbackUrl: '/' }); }}
            className="mt-8 flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          <p className="my-6 text-center text-sm text-slate-500">or use your email</p>

          {/* Selector tip */}
          <div className="mb-5 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setType('user')} className={`rounded-lg py-2.5 text-sm font-semibold transition ${type === 'user' ? 'bg-orange-600 text-white' : 'border border-slate-300 text-slate-700'}`}>
              Normal User
            </button>
            <button type="button" onClick={() => setType('merchant')} className={`rounded-lg py-2.5 text-sm font-semibold transition ${type === 'merchant' ? 'bg-orange-600 text-white' : 'border border-slate-300 text-slate-700'}`}>
              Merchant
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <label className="block text-sm font-medium">
              Name
              <input type="text" required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-4 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30" />
            </label>

            {type === 'merchant' && (
              <>
                <label className="block text-sm font-medium">
                  Company Name
                  <input type="text" required placeholder="Company SRL" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-4 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30" />
                </label>
                <label className="block text-sm font-medium">
                  VAT / CUI
                  <input type="text" placeholder="RO12345678" value={form.vatNumber} onChange={(e) => setForm({ ...form, vatNumber: e.target.value })} className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-4 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30" />
                </label>
              </>
            )}

            <label className="block text-sm font-medium">
              Email
              <input type="email" required placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-4 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30" />
            </label>

            <label className="block text-sm font-medium">
              Password
              <input type="password" required minLength={6} placeholder="At least 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-4 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30" />
            </label>

            {error && <p className="text-sm text-red-700">{error}</p>}

            <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-orange-600 font-semibold text-white hover:bg-orange-700 disabled:opacity-60">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Creating account' : 'Create account'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}