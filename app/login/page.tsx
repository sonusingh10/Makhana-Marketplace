'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      const result = await response.json();
      if (!response.ok) setError(result.error ?? 'Sign in failed.');
      else window.location.assign(result.user.role === 'ADMIN' ? '/admin/registrations' : '/');
    } catch { setError('Sign in is temporarily unavailable.'); }
    finally { setBusy(false); }
  }
  return <main className="register-page"><Link href="/" className="register-back">← Makhana Maketplace</Link><section className="register-card"><p className="eyebrow">Welcome back</p><h1>Sign in</h1><form onSubmit={submit}><label>Mobile or email<input name="identifier" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span></button></form><p className="register-foot">New to the marketplace? <Link href="/register">Create an account</Link></p></section></main>;
}
