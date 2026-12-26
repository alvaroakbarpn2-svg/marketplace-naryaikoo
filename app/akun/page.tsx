'use client';
import { useEffect, useState } from 'react';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '@/lib/db';

export default function Akun() {
  const [email, setEmail] = useState(''), [daftar, setDaftar] = useState(false), [msg, setMsg] = useState('');
  useEffect(() => auth ? onAuthStateChanged(auth, u => setEmail(u?.email || '')) : undefined, []);
  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!auth) return setMsg('Toko belum dikonfigurasi.');
    const f = new FormData(e.currentTarget);
    try { await (daftar ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, String(f.get('e')), String(f.get('p'))); setMsg(''); }
    catch { setMsg(daftar ? 'Gagal daftar. Email mungkin sudah dipakai.' : 'Email atau kata sandi salah.'); }
  }
  if (email) return <div className="card"><h1>Akun saya</h1><p>{email}</p><div className="row"><a className="btn" href="/riwayat">Riwayat transaksi</a><button className="btn alt" onClick={() => signOut(auth!)}>Keluar</button></div></div>;
  return <form className="card" onSubmit={kirim}>
    <h1>{daftar ? 'Daftar' : 'Masuk'}</h1>
    <input name="e" type="email" placeholder="Email" required /><input name="p" type="password" placeholder="Kata sandi (minimal 8 karakter)" minLength={8} required />
    <p role="alert">{msg}</p>
    <div className="row"><button className="btn">{daftar ? 'Daftar' : 'Masuk'}</button><button type="button" className="btn alt" onClick={() => { setDaftar(!daftar); setMsg(''); }}>{daftar ? 'Sudah punya akun' : 'Buat akun baru'}</button></div>
  </form>;
}
