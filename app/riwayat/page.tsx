'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { auth, db, rp } from '@/lib/db';
const label: any = { PENDING: 'Menunggu pembayaran', PAID: 'Lunas', EXPIRED: 'Kedaluwarsa', FAILED: 'Gagal' };

export default function Riwayat() {
  const [list, setList] = useState<any[]>([]), [msg, setMsg] = useState('Memuat...'), [login, setLogin] = useState(true);
  useEffect(() => { (async () => {
    await auth?.authStateReady();
    const uid = auth?.currentUser?.uid;
    if (!uid) { setLogin(false); return setMsg('Masuk dulu untuk melihat riwayat transaksi.'); }
    try {
      const r = await getDocs(query(collection(db!, 'orders'), where('user_id', '==', uid)));
      setList(r.docs.map(d => d.data()).sort((a, b) => b.created_at.localeCompare(a.created_at)));
      setMsg(r.empty ? 'Belum ada transaksi.' : '');
    } catch { setMsg('Riwayat gagal dimuat.'); }
  })(); }, []);
  return <><h1>Riwayat transaksi</h1><p>{msg}</p>{!login && <a className="btn" href="/akun">Daftar/Masuk</a>}
    {list.map(o => <a className="card" style={{ display: 'block', color: 'inherit' }} key={o.id} href={'/order/' + o.id}><b>{label[o.status]}</b><div className="price">{rp(o.total)}</div>{new Date(o.created_at).toLocaleString('id-ID')}</a>)}</>;
}
