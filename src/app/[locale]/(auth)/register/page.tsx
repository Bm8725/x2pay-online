'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

const fields = [
  { key: 'name', label: 'Name', type: 'text', auto: 'name', hint: 'Your name' },
  { key: 'email', label: 'Email', type: 'email', auto: 'email', hint: 'you@example.com' },
  { key: 'password', label: 'Password', type: 'password', auto: 'new-password', hint: 'At least 6 characters' },
] as const;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const body = { ...form, name: form.name.trim(), email: form.email.trim() };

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
      router.push(login?.error ? '/login' : '/dashboard');
      router.refresh();
    } catch {
      setError('Something went wrong. Try again.');
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-dvh w-full bg-white text-slate-900 lg:grid-cols-2">
      <section className="flex flex-col justify-between gap-6 bg-orange-600 px-6 py-8 text-white sm:px-10 lg:p-16">
        <p className="text-2xl font-black tracking-tight">x2pay</p>
        <div>
          <h1 className="max-w-md text-3xl font-bold leading-tight sm:text-4xl lg:text-6xl">
            Your machines, paid by QR.
          </h1>
          <p className="mt-4 hidden max-w-sm text-lg text-orange-100 sm:block">
            See sales, temperature and alerts in one place.
          </p>
        </div>
        <p className="hidden text-sm text-orange-200 lg:block">x2pay.online</p>
      </section>

      <section className="flex items-start justify-center px-6 py-10 sm:px-10 lg:items-center">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-bold">Create account</h2>
          <p className="mt-1 text-sm text-slate-600">
            Already have one?{' '}
            <a href="/login" className="font-semibold text-orange-700 underline">Sign in</a>
          </p>

          <button
            type="button"
            onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            className="mt-8 h-12 w-full rounded-lg border border-slate-300 font-semibold hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            Continue with Google
          </button>

          <p className="my-6 text-center text-sm text-slate-500">or use your email</p>

          <form onSubmit={handleRegister} className="space-y-4">
            {fields.map((f) => (
              <label key={f.key} className="block text-sm font-medium">
                {f.label}
                <input
                  type={f.type}
                  required
                  minLength={f.key === 'password' ? 6 : undefined}
                  autoComplete={f.auto}
                  placeholder={f.hint}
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
              {loading ? 'Creating account' : 'Create account'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}