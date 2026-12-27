'use client';
import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, updateDoc } from 'firebase/firestore';
import { auth, db, rp, CATS } from '@/lib/db';
import Icon from '@/components/Icon';
import Profile from '@/components/Profile';

const STATUS = ['Tersedia', 'Terjual', 'Belum Tersedia Lagi'];
const blank = { id: '', name: '', description: '', category: 'Hosting', price: '', status: 'Tersedia', photo: '' };
// Foto dikecilkan lalu disimpan di Firestore, jadi tidak perlu Firebase Storage.
async function shrink(file: File) {
  const img = await createImageBitmap(file), k = Math.min(1, 700 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}

export default function Admin() {
  const [ok, setOk] = useState(false), [msg, setMsg] = useState('Memeriksa...'), [tab, setTab] = useState('dash'), [f, setF] = useState<any>(blank);
  const [products, setP] = useState<any[]>([]), [orders, setO] = useState<any[]>([]), [users, setU] = useState<any[]>([]);
  const rows = async (n: string) => (await getDocs(collection(db!, n))).docs.map(d => ({ ...d.data(), id: d.id }) as any);
  const load = useCallback(async () => {
    const u = auth?.currentUser;
    if (!u || !db) { setOk(false); return setMsg('Masuk dengan akun admin.'); }
    try {
      if (!(await getDoc(doc(db, 'admins', u.uid))).exists()) { setOk(false); return setMsg('Akun ini bukan admin.'); }
      setOk(true); setMsg('');
      setP(await rows('products'));
      setO((await rows('orders')).sort((a: any, b: any) => b.created_at.localeCompare(a.created_at)));
      setU(await rows('users'));
    } catch { setMsg('Gagal memuat. Publish ulang firestore.rules.'); }
  }, []);
  useEffect(() => auth ? onAuthStateChanged(auth, load) : setMsg('Firebase belum dikonfigurasi.'), [load]);
  const done = (p: Promise<unknown>) => p.then(() => { setF(blank); load(); }, e => setMsg(e.message));

  if (!ok) return <><p role="alert">{msg}</p><Profile /></>;
  const today = new Date().toDateString();
  const stats = [['wallet', 'Pendapatan', rp(orders.filter(o => o.status === 'PAID').reduce((t, o) => t + o.total, 0))], ['bag', 'Jumlah produk', products.length],
    ['history', 'Pesanan hari ini', orders.filter(o => new Date(o.created_at).toDateString() === today).length], ['user', 'User aktif (7 hari)', users.filter(u => u.lastSeen > Date.now() - 7 * 864e5).length]] as const;

  return <>
    <p role="alert">{msg}</p>
    {tab === 'dash' && <><img className="banner" src="/admin-banner.jpg" alt="Selamat datang di Panel Admin Marketplace Naryaikoo" />
      <div className="stats">{stats.map(([i, t, v]) => <div className="card" key={t}><Icon n={i} /><strong>{v}</strong>{t}</div>)}</div>
      <h2>Pesanan</h2>{orders.slice(0, 50).map(o => <div className="card" key={o.id}><b>{o.status === 'PAID' ? 'Lunas' : o.status}</b> · {rp(o.total)}
        <div>{o.buyer_name}, {o.buyer_wa}</div><div>{o.items.map((i: any) => `${i.qty} × ${i.name}`).join(', ')}</div><div>{o.note}</div>
        {o.status === 'PAID' && <label><input type="checkbox" checked={o.delivered} onChange={e => done(updateDoc(doc(db!, 'orders', o.id), { delivered: e.target.checked }))} /> Sudah dikirim</label>}</div>)}</>}
    {tab === 'produk' && <><form className="card" onSubmit={e => {
      e.preventDefault(); const { id, ...row } = f; row.price = Math.round(Number(row.price)); row.available = row.status === 'Tersedia'; row.created_at ||= new Date().toISOString();
      done(id ? updateDoc(doc(db!, 'products', id), row) : addDoc(collection(db!, 'products'), row));
    }}>
      <h2>{f.id ? 'Edit produk' : 'Tambah produk'}</h2>
      <input placeholder="Nama produk" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required />
      <label>Foto akun<input type="file" accept="image/*" onChange={async e => { const file = e.target.files?.[0]; if (file) try { const photo = await shrink(file); setF((v: any) => ({ ...v, photo })); } catch { setMsg('Foto tidak bisa dibaca.'); } }} /></label>
      {f.photo && <img className="photo" src={f.photo} alt="Pratinjau" />}
      <input type="number" min={1000} max={10000000} placeholder="Harga" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} required />
      <textarea placeholder="Deskripsi" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
      <select value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
      <select aria-label="Status" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>{STATUS.map(s => <option key={s}>{s}</option>)}</select>
      <div className="row"><button className="btn">Simpan</button><button type="button" className="btn alt" onClick={() => setF(blank)}>Batal</button></div></form>
      {products.map(p => <div className="card" key={p.id}>{p.photo && <img className="photo" src={p.photo} alt={p.name} />}<b>{p.name}</b> · {rp(p.price)}
        <select aria-label="Status produk" value={p.status || (p.available ? 'Tersedia' : 'Belum Tersedia Lagi')} onChange={e => done(updateDoc(doc(db!, 'products', p.id), { status: e.target.value, available: e.target.value === 'Tersedia' }))}>{STATUS.map(s => <option key={s}>{s}</option>)}</select>
        <div className="row"><button className="btn alt" onClick={() => { setF({ ...blank, ...p }); scrollTo(0, 0); }}>Edit</button><button className="btn alt" onClick={() => { if (confirm('Hapus produk ini?')) done(deleteDoc(doc(db!, 'products', p.id))); }}>Hapus</button></div></div>)}</>}
    {tab === 'akun' && <Profile />}
    <nav className="tabs">{[['dash', 'chart', 'Dashboard'], ['produk', 'bag', 'Kelola Produk'], ['akun', 'user', 'Akun']].map(([k, i, t]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => { setTab(k); load(); scrollTo(0, 0); }}><Icon n={i} />{t}</button>)}</nav>
  </>;
}
