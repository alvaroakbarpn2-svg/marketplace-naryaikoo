'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { auth, db, rp, CATS } from '@/lib/db';
import Icon from '@/components/Icon';

function Banner() {
  const [i, setI] = useState(0), [x, setX] = useState(0);
  useEffect(() => { const t = setTimeout(() => setI((i + 1) % 2), 4000); return () => clearTimeout(t); }, [i]);
  return <div className="slider" onTouchStart={e => setX(e.touches[0].clientX)} onTouchEnd={e => Math.abs(e.changedTouches[0].clientX - x) > 40 && setI((i + 1) % 2)}>
    <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>
      <a href="#produk"><img src="/banner1.jpg" alt="Marketplace Naryaikoo: Hosting, Free Fire, Roblox. WhatsApp 0882022464625" /></a>
      <a href="#produk"><img src="/banner2.jpg" alt="Kode promo 1JANUARI, potongan harga khusus bulan Januari" /></a>
    </div>
    <div className="dots">{[0, 1].map(n => <button key={n} aria-label={'Banner ' + (n + 1)} className={n === i ? 'on' : ''} onClick={() => setI(n)} />)}</div>
  </div>;
}

export default function Toko() {
  const [list, setList] = useState<any[]>([]), [cat, setCat] = useState('Semua'), [cart, setCart] = useState<Record<string, number>>({});
  const [q, setQ] = useState(''), [hi, setHi] = useState('Halo');
  useEffect(() => { const h = new Date().getHours(); setHi('Selamat ' + (h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam')); }, []);
  const [msg, setMsg] = useState('Memuat produk...'), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  useEffect(() => {
    if (!db) return setMsg('Toko belum dikonfigurasi. Isi environment variables Firebase (lihat README).');
    getDocs(query(collection(db, 'products'), orderBy('created_at'))).then(r => { setList(r.docs.map(d => ({ ...d.data(), id: d.id }))); setMsg(''); }, () => setMsg('Produk gagal dimuat.'));
  }, []);
  useEffect(() => { try { setCart(JSON.parse(sessionStorage.getItem('cart') || '{}')); } catch {} }, []);
  const chosen = list.filter(p => cart[p.id]), total = chosen.reduce((t, p) => t + p.price * cart[p.id], 0);
  const set = (id: string, q: number) => setCart(c => { const n = { ...c, [id]: Math.min(q, 99) }; if (q < 1) delete n[id]; try { sessionStorage.setItem('cart', JSON.stringify(n)); } catch {} return n; });
  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      await auth?.authStateReady();
      const token = await auth?.currentUser?.getIdToken();
      const r = await fetch('/api/checkout', { method: 'POST', headers: token ? { Authorization: 'Bearer ' + token } : {}, body: JSON.stringify({ ...Object.fromEntries(new FormData(e.currentTarget) as any), cart }) });
      const j = await r.json();
      if (r.ok) { try { sessionStorage.removeItem('cart'); } catch {} return location.assign('/order/' + j.id); }
      setErr(j.error);
    } catch { setErr('Koneksi bermasalah. Coba lagi.'); }
    setBusy(false);
  }
  const shown = list.filter(p => (cat === 'Semua' || p.category === cat) && (p.name + ' ' + p.category).toLowerCase().includes(q.toLowerCase()));
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  return <>
    <section className="hero"><p>{hi}</p><h1>Mau belanja<br />apa hari ini?</h1></section>
    <form id="cari" className="search" onSubmit={e => { e.preventDefault(); go('produk'); }}><input aria-label="Cari produk" placeholder="Cari hosting, Free Fire, Roblox" value={q} onChange={e => setQ(e.target.value)} /><button className="btn" aria-label="Cari">›</button></form>
    <Banner />
    <div className="cats" id="kategori">{['Semua', ...CATS].map((c, n) => <button key={c} aria-pressed={c === cat} onClick={() => { setCat(c); go('produk'); }}><span><Icon n={['bag', 'server', 'fire', 'game'][n]} /></span>{c}</button>)}</div>
    <h2 id="produk">{cat === 'Semua' ? 'Semua produk' : cat}</h2>
    <p>{msg || (!shown.length && 'Belum ada produk di kategori ini.')}</p>
    <div className="grid">{shown.map(p => <article className="card" key={p.id}>
      {p.photo && <img className="photo" src={p.photo} alt={p.name} />}<small>{p.category}</small><h3>{p.name}</h3><p>{p.description}</p><div className="price">{rp(p.price)}</div>
      <button className="btn" disabled={!p.available} onClick={() => set(p.id, (cart[p.id] || 0) + 1)}>{p.available ? 'Beli' : p.status || 'Habis'}</button>
    </article>)}</div>
    {chosen.length > 0 && <form className="card" id="keranjang" onSubmit={pay} style={{ marginTop: 24 }}>
      <h2>Pesananmu</h2>
      {chosen.map(p => <div className="row" key={p.id}><b>{p.name}</b><button type="button" className="btn alt" aria-label="Kurangi" onClick={() => set(p.id, cart[p.id] - 1)}>−</button>{cart[p.id]}<button type="button" className="btn alt" aria-label="Tambah" onClick={() => set(p.id, cart[p.id] + 1)}>+</button><span>{rp(p.price * cart[p.id])}</span></div>)}
      <div className="price">Total {rp(total)}</div>
      <input name="name" placeholder="Nama" required /><input name="wa" placeholder="Nomor WhatsApp" inputMode="tel" required />
      <textarea name="note" placeholder="Catatan: ID Free Fire, username Roblox, atau nama domain. Jangan kirim kata sandi." />
      <input name="promo" placeholder="Kode promo (opsional)" /><small>Potongan dihitung saat QRIS dibuat.</small><p role="alert">{err}</p><button className="btn" disabled={busy}>{busy ? 'Membuat QRIS...' : 'Bayar dengan QRIS'}</button>
    </form>}
    {chosen.length > 0 && <button className="btn float" onClick={() => go('keranjang')}>Lihat keranjang ({chosen.length}) {rp(total)}</button>}
  </>;
}
