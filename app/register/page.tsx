'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch('/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) setError(result.error ?? 'Registration failed.');
      else { setMessage(result.message); formElement.reset(); }
    } catch { setError('Registration is temporarily unavailable. Please try again.'); }
    finally { setBusy(false); }
  }

  return <main className="register-page"><Link href="/" className="register-back">← Makhana Maketplace</Link><section className="register-card"><p className="eyebrow">Join the marketplace</p><h1>Create your account</h1><p className="register-copy">Submit your details to get started. New accounts are reviewed before marketplace access is enabled.</p>
    <form onSubmit={submit}>
      <label>Full name<input name="fullName" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label>Mobile number<input name="mobile" type="tel" autoComplete="tel" placeholder="+91…" required /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /><small>Use your mobile number or email address to sign in. Verification codes are currently turned off.</small></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" minLength={12} required /><small>Use at least 12 characters.</small></label>
      <label>Account type<select name="role" required><option value="FARMER">Farmer</option><option value="FPO">FPO / Farmer organisation</option><option value="SUPPLIER">Supplier / Wholesaler</option><option value="BUSINESS_BUYER">Business buyer</option></select></label>
      <label>Farm or business name<input name="businessName" required minLength={2} maxLength={160} /></label>
      <label>District<input name="district" required defaultValue="Bihar" /></label>
      <div className="register-row"><label>City<input name="city" /></label><label>Village<input name="village" /></label></div>
      <label>Address <span>(optional)</span><textarea name="address" rows={2} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}
      <button className="button" disabled={busy}>{busy ? 'Submitting…' : 'Submit registration'} <span aria-hidden="true">→</span></button>
    </form>
    <p className="register-foot">Already registered? <Link href="/login">Sign in</Link></p>
  </section></main>;
}
