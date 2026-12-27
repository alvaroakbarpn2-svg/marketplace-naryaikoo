'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { auth, db, rp } from '@/lib/db';
import { Cart, getCart, saveCart } from '@/lib/cart';

export default function Keranjang() {
  const [list, setList] = useState<any[] | null>(null), [cart, setCart] = useState<Cart>({}), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  useEffect(() => {
    setCart(getCart());
    if (db) getDocs(collection(db, 'products')).then(r => setList(r.docs.map(d => ({ ...d.data(), id: d.id }))), () => setErr('Produk gagal dimuat.'));
  }, []);
  // Barang yang sudah dihapus atau tidak tersedia tidak ikut dihitung.
  const chosen = (list || []).filter(p => p.available && cart[p.id]), total = chosen.reduce((t, p) => t + p.price * cart[p.id], 0);
  const set = (id: string, q: number) => { const n = { ...cart, [id]: Math.min(q, 99) }; if (q < 1) delete n[id]; setCart(n); saveCart(n); };
  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const form = Object.fromEntries(new FormData(e.currentTarget) as any);
    try {
      await auth?.authStateReady();
      const token = await auth?.currentUser?.getIdToken();
      const r = await fetch('/api/checkout', { method: 'POST', headers: token ? { Authorization: 'Bearer ' + token } : {}, body: JSON.stringify({ ...form, cart: Object.fromEntries(chosen.map(p => [p.id, cart[p.id]])) }) });
      const j = await r.json();
      if (r.ok) { saveCart({}); return location.assign('/order/' + j.id); }
      setErr(j.error);
    } catch { setErr('Server bermasalah. Hubungi admin lewat WhatsApp.'); }
    setBusy(false);
  }
  if (!list) return <p>{err || 'Memuat keranjang...'}</p>;
  if (!chosen.length) return <div className="card"><h1>Keranjang kosong</h1><a className="btn" href="/">Mulai belanja</a></div>;
  return <form className="card" onSubmit={pay}><h1>Pesananmu</h1>
    {chosen.map(p => <div className="row" key={p.id}><b>{p.name}</b><button type="button" className="btn alt" aria-label="Kurangi" onClick={() => set(p.id, cart[p.id] - 1)}>−</button>{cart[p.id]}<button type="button" className="btn alt" aria-label="Tambah" onClick={() => set(p.id, cart[p.id] + 1)}>+</button><span>{rp(p.price * cart[p.id])}</span></div>)}
    <div className="price">Total {rp(total)}</div>
    <input name="name" placeholder="Nama" required /><input name="wa" placeholder="Nomor WhatsApp" inputMode="tel" required />
    <textarea name="note" placeholder="Catatan: ID Free Fire, username Roblox, atau nama domain. Jangan kirim kata sandi." />
    <input name="promo" placeholder="Kode promo (opsional)" /><small>Potongan dihitung saat QRIS dibuat.</small>
    <p role="alert">{err}</p><button className="btn" disabled={busy}>{busy ? 'Membuat QRIS...' : 'Bayar dengan QRIS'}</button></form>;
}
