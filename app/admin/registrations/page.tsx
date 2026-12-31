'use client';

import { useEffect, useState } from 'react';
type Registration = { id: string; fullName: string; mobile: string; email: string | null; role: string; createdAt: string; location: { district: string; city: string | null; village: string | null } | null };
export default function AdminRegistrationsPage() {
  const [items, setItems] = useState<Registration[]>([]); const [error, setError] = useState('');
  async function load() { const response = await fetch('/api/admin/registrations'); const data = await response.json(); if (!response.ok) { setError(data.error ?? 'Could not load registrations.'); return; } setItems(data.registrations); }
  useEffect(() => { void load(); }, []);
  async function review(item: Registration, decision: 'approve' | 'reject') {
    let reason: string | undefined;
    if (decision === 'reject') { reason = window.prompt('Reason for rejection (optional):') ?? undefined; if (reason === undefined) return; }
    const response = await fetch(`/api/admin/registrations/${item.id}/review`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ decision, reason }) });
    const data = await response.json(); if (!response.ok) { setError(data.error ?? 'Review failed.'); return; } await load();
  }
  return <main className="register-page"><section className="register-card admin-card"><p className="eyebrow">Administration</p><h1>Pending registrations</h1>{error && <p role="alert" className="form-error">{error}</p>}{items.length === 0 && !error && <p className="register-copy">No pending registrations.</p>}{items.map(item => <article className="review-item" key={item.id}><h2>{item.fullName}</h2><p>{item.role.replaceAll('_', ' ')} · {item.location?.district ?? 'Location missing'}</p><p>{item.mobile} · {item.email ?? 'No email'}<br />{item.location?.village || item.location?.city || ''}</p><div><button className="button" onClick={() => void review(item, 'approve')}>Approve</button><button className="review-reject" onClick={() => void review(item, 'reject')}>Reject</button></div></article>)}</section></main>;
}
