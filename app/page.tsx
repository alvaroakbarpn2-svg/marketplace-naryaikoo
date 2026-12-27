'use client';
import { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore';
import { auth, db, rp, CATS } from '@/lib/db';
import Icon from '@/components/Icon';
import Buy from '@/components/Buy';

function Banner() {
  const [i, setI] = useState(0), [x, setX] = useState(0), [img, setImg] = useState<string[]>([]);
  useEffect(() => { if (db) getDoc(doc(db, 'settings', 'banners')).then(s => setImg(s.data()?.items || []), () => {}); }, []);
  useEffect(() => { const t = setTimeout(() => setI((i + 1) % 2), 4000); return () => clearTimeout(t); }, [i]);
  return <div className="slider" onTouchStart={e => setX(e.touches[0].clientX)} onTouchEnd={e => Math.abs(e.changedTouches[0].clientX - x) > 40 && setI((i + 1) % 2)}>
    <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>
      <a href="#produk"><img src={img[0] || '/banner1.jpg'} alt="Marketplace Naryaikoo: Hosting, Free Fire, Roblox. WhatsApp 0882022464625" /></a>
      <a href="#produk"><img src={img[1] || '/banner2.jpg'} alt="Kode promo 1JANUARI, potongan harga khusus bulan Januari" /></a>
    </div>
    <div className="dots">{[0, 1].map(n => <button key={n} aria-label={'Banner ' + (n + 1)} className={n === i ? 'on' : ''} onClick={() => setI(n)} />)}</div>
  </div>;
}

export default function Toko() {
  const [list, setList] = useState<any[]>([]), [cat, setCat] = useState('Semua');
  const [q, setQ] = useState(''), [hi, setHi] = useState('Halo');
  useEffect(() => { const h = new Date().getHours(); setHi('Selamat ' + (h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam')); }, []);
  const [msg, setMsg] = useState('Memuat produk...');
  useEffect(() => {
    if (!db) return setMsg('Toko belum dikonfigurasi. Isi environment variables Firebase (lihat README).');
    getDocs(query(collection(db, 'products'), orderBy('created_at'))).then(r => { setList(r.docs.map(d => ({ ...d.data(), id: d.id }))); setMsg(''); }, () => setMsg('Produk gagal dimuat.'));
  }, []);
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
      <a className="detail" href={'/produk/' + p.id}>{p.photo && <img className="photo" src={p.photo} alt="" />}<small>{p.category}</small><h3>{p.name}</h3><div className="price">{rp(p.price)}</div></a>
      <Buy p={p} />
    </article>)}</div>
  </>;
}
