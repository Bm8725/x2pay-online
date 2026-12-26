// PAGINA DE PAROLA UITATA -> pune in: src/app/[locale]/(auth)/forgot-password/page.tsx
'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      setMessage(
        res.ok
          ? 'If this email has an account, you will receive a reset link.'
          : 'Password reset is not available right now.'
      );
    } catch {
      setMessage('Something went wrong. Try again.');
    }
    setLoading(false);
  };

  return (
    <main className="flex min-h-dvh w-full flex-col bg-white text-slate-900">
      <header className="bg-orange-600 px-6 py-10 text-center text-white">
        <p className="text-2xl font-black">x2pay</p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Reset password</h1>
      </header>

      <div className="mx-auto w-full max-w-sm px-6 py-10">
        <p className="text-slate-600">Enter your email to get a reset link.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-4 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30"
            />
          </label>

          {message && <p role="status" className="text-sm text-slate-700">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-orange-600 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Send reset link
          </button>
        </form>

        <a href="/login" className="mt-6 block text-center text-sm text-orange-700 underline">
          Back to sign in
        </a>
      </div>
    </main>
  );
}