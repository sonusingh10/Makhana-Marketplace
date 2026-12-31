'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
type Grade = { id: string; name: string };
type ListingImage = { id: string; altText: string | null };
type Listing = { images: ListingImage[]; id: string; productName: string; description: string; pricePerKg: string; stockKg: string; minimumOrderKg: string; district: string; status: string; updatedAt: string; grade: Grade };

export default function MyListingsPage() {
  const [grades, setGrades] = useState<Grade[]>([]); const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false); const [edits, setEdits] = useState<Record<string, { pricePerKg: string; stockKg: string }>>({});
  const load = useCallback(async () => {
    const [gradeResponse, listingResponse] = await Promise.all([fetch('/api/listings/grades'), fetch('/api/listings?mine=1')]);
    const gradeData = await gradeResponse.json(); const listingData = await listingResponse.json();
    if (!gradeResponse.ok || !listingResponse.ok) { setError(listingData.error ?? 'Sign in with a verified seller account to manage listings.'); return; }
    setGrades(gradeData.grades); setListings(listingData.listings);
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const formElement = event.currentTarget;
    const response = await fetch('/api/listings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(formElement).entries())) });
    const result = await response.json();
    if (!response.ok) setError(result.error ?? 'Could not create listing.');
    else { setNotice('Listing created.'); formElement.reset(); await load(); }
    setBusy(false);
  }
  async function saveAmounts(listing: Listing) {
    const values = edits[listing.id] ?? { pricePerKg: listing.pricePerKg, stockKg: listing.stockKg };
    const response = await fetch(`/api/listings/${listing.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pricePerKg: Number(values.pricePerKg), stockKg: Number(values.stockKg) }) });
    const result = await response.json(); if (!response.ok) { setError(result.error ?? 'Could not update listing.'); return; } setNotice('Price and stock saved.'); await load();
  }
  async function uploadImages(listing: Listing, files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      const body = new FormData(); body.set('image', file);
      const response = await fetch(`/api/listings/${listing.id}/images`, { method: 'POST', body });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? 'Image upload failed.'); break; }
    }
    await load();
  }
  async function deleteImage(listing: Listing, image: ListingImage) {
    const response = await fetch(`/api/listings/${listing.id}/images?imageId=${encodeURIComponent(image.id)}`, { method: 'DELETE' });
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? 'Could not remove image.'); return; }
    await load();
  }
  async function setStatus(listing: Listing) {
    const status = listing.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    const response = await fetch(`/api/listings/${listing.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status }) });
    const result = await response.json(); if (!response.ok) { setError(result.error ?? 'Could not update listing.'); return; } await load();
  }
  return <main className="register-page"><Link className="register-back" href="/">← Makhana Maketplace</Link><section className="register-card listing-card"><p className="eyebrow">Seller workspace</p><h1>My listings</h1><p className="register-copy">Manage your Makhana grades, asking prices and available stock. Each price and stock update is recorded.</p>
    <h2 className="listing-section-title">Create a listing</h2><form onSubmit={create} className="listing-form"><label>Grade<select name="gradeId" required>{grades.map(grade => <option key={grade.id} value={grade.id}>{grade.name}</option>)}</select></label><label>Price per kg (₹)<input name="pricePerKg" type="number" min="0.01" step="0.01" required /></label><label>Available stock (kg)<input name="stockKg" type="number" min="0.001" step="0.001" required /></label><label>Minimum order (kg)<input name="minimumOrderKg" type="number" min="0.001" step="0.001" required /></label><label>District<input name="district" required /></label><label>Village / city<input name="village" /></label><label className="listing-wide">Quality and product details<textarea name="description" rows={3} maxLength={3000} /></label>{error && <p className="form-error listing-wide" role="alert">{error}</p>}{notice && <p className="form-success listing-wide" role="status">{notice}</p>}<button className="button listing-wide" disabled={busy || grades.length === 0}>{busy ? 'Saving…' : 'Publish listing'} <span aria-hidden="true">→</span></button></form>
    <h2 className="listing-section-title">Your active and paused listings</h2>{listings.length === 0 ? <p className="register-copy">No listings yet.</p> : <div className="seller-listings">{listings.map(listing => <article className="seller-listing" key={listing.id}><div><span className="listing-state">{listing.status}</span><h3>{listing.productName} · {listing.grade.name}</h3><p>₹{Number(listing.pricePerKg).toLocaleString('en-IN')} / kg · {Number(listing.stockKg).toLocaleString('en-IN')} kg available · minimum {listing.minimumOrderKg} kg</p><p>{listing.district} · Updated {new Date(listing.updatedAt).toLocaleString()}</p><div className="listing-images">{listing.images.map(image => <figure key={image.id}><Image src={`/api/listing-images/${image.id}`} alt={image.altText || `${listing.productName} ${listing.grade.name}`} width={64} height={54} unoptimized /><button type="button" onClick={() => void deleteImage(listing, image)} aria-label="Remove image">×</button></figure>)}<label className="image-upload">Add photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => void uploadImages(listing, event.target.files)} disabled={listing.images.length >= 5} /></label></div><div className="listing-edit-row"><label>Price ₹/kg<input type="number" min="0.01" step="0.01" value={edits[listing.id]?.pricePerKg ?? listing.pricePerKg} onChange={event => setEdits(current => ({ ...current, [listing.id]: { pricePerKg: event.target.value, stockKg: current[listing.id]?.stockKg ?? listing.stockKg } }))} /></label><label>Stock kg<input type="number" min="0.001" step="0.001" value={edits[listing.id]?.stockKg ?? listing.stockKg} onChange={event => setEdits(current => ({ ...current, [listing.id]: { pricePerKg: current[listing.id]?.pricePerKg ?? listing.pricePerKg, stockKg: event.target.value } }))} /></label><button className="button" onClick={() => void saveAmounts(listing)}>Save</button></div></div><button className="review-reject" onClick={() => void setStatus(listing)}>{listing.status === 'ACTIVE' ? 'Pause' : 'Activate'}</button></article>)}</div>}
  </section></main>;
}
