'use client';
import { useCallback, useEffect, useState } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, updateDoc } from 'firebase/firestore';
import { auth, db, rp, CATS } from '@/lib/db';
const blank = { id: '', name: '', description: '', category: 'Hosting', price: '', available: true };

export default function Admin() {
  const [ok, setOk] = useState(false), [msg, setMsg] = useState(''), [f, setF] = useState<any>(blank);
  const [products, setP] = useState<any[]>([]), [orders, setO] = useState<any[]>([]);
  const rows = async (name: string, ...q: any[]) => (await getDocs(query(collection(db!, name), ...q))).docs.map(d => ({ ...d.data(), id: d.id }) as any);
  const load = useCallback(async () => {
    if (!auth || !db) return setMsg('Firebase belum dikonfigurasi.');
    await auth.authStateReady();
    if (!auth.currentUser) return;
    try {
      if (!(await getDoc(doc(db, 'admins', auth.currentUser.uid))).exists()) return setMsg('Akun ini bukan admin.');
      setOk(true); setMsg('');
      setP(await rows('products', orderBy('created_at')));
      setO(await rows('orders', orderBy('created_at', 'desc'), limit(100)));
    } catch { setMsg('Gagal memuat. Cek Firestore Rules.'); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const done = (p: Promise<unknown>) => p.then(() => { setF(blank); load(); }, e => setMsg(e.message));

  if (!ok) return <form className="card" onSubmit={async e => {
    e.preventDefault(); const d = new FormData(e.currentTarget);
    try { await signInWithEmailAndPassword(auth!, String(d.get('e')), String(d.get('p'))); load(); }
    catch { setMsg('Email atau kata sandi salah, atau Firebase belum diisi.'); }
  }}><h1>Masuk admin</h1><input name="e" type="email" placeholder="Email" required /><input name="p" type="password" placeholder="Kata sandi" required /><p>{msg}</p><button className="btn">Masuk</button></form>;

  return <>
    <div className="row"><h1>Dashboard</h1><button className="btn alt" onClick={load}>Muat ulang</button><button className="btn alt" onClick={async () => { await signOut(auth!); setOk(false); }}>Keluar</button></div>
    <p role="alert">{msg}</p>
    <form className="card" onSubmit={e => {
      e.preventDefault(); const { id, ...row } = f; row.price = Math.round(Number(row.price));
      done(id ? updateDoc(doc(db!, 'products', id), row) : addDoc(collection(db!, 'products'), { ...row, created_at: new Date().toISOString() }));
    }}>
      <h2>{f.id ? 'Ubah produk' : 'Tambah produk'}</h2>
      <input placeholder="Nama produk" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required />
      <textarea placeholder="Deskripsi" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
      <select value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
      <input type="number" min={1000} max={10000000} placeholder="Harga (angka saja, mis. 15000)" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} required />
      <label><input type="checkbox" checked={f.available} onChange={e => setF({ ...f, available: e.target.checked })} /> Tersedia</label>
      <div className="row"><button className="btn">Simpan produk</button><button type="button" className="btn alt" onClick={() => setF(blank)}>Batal</button></div>
    </form>
    <h2>Produk</h2>
    {products.map(p => <div className="card row" key={p.id}><b>{p.name}</b> {rp(p.price)} {p.available ? 'Tersedia' : 'Habis'}
      <button className="btn alt" onClick={() => { setF(p); scrollTo(0, 0); }}>Ubah</button>
      <button className="btn alt" onClick={async () => { if (confirm('Hapus produk ini?')) done(deleteDoc(doc(db!, 'products', p.id))); }}>Hapus</button></div>)}
    <h2>Pesanan</h2>
    {orders.map(o => <div className="card" key={o.id}>
      <b>{o.status === 'PAID' ? 'Lunas' : o.status}</b> · {rp(o.total)} · {new Date(o.created_at).toLocaleString('id-ID')}
      <div>{o.buyer_name}, {o.buyer_wa}</div><div>{o.items.map((i: any) => `${i.qty} × ${i.name}`).join(', ')}</div><div>{o.note}</div>
      {o.status === 'PAID' && <label><input type="checkbox" checked={o.delivered} onChange={e => done(updateDoc(doc(db!, 'orders', o.id), { delivered: e.target.checked }))} /> Sudah dikirim</label>}
    </div>)}
  </>;
}
