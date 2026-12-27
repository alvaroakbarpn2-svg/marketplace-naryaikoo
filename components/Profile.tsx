'use client';
import { useEffect, useState } from 'react';
import { createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential, signInWithEmailAndPassword, signOut, updatePassword, updateProfile, User, verifyBeforeUpdateEmail } from 'firebase/auth';
import { deleteField, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db, rp } from '@/lib/db';
import Icon from './Icon';

const Title = ({ n, t }: { n: string; t: string }) => <h3 className="row-i"><Icon n={n} />{t}</h3>;

export default function Profile() {
  const [user, setUser] = useState<User | null>(null), [data, setData] = useState<any>({}), [msg, setMsg] = useState(''), [daftar, setDaftar] = useState(false), [count, setCount] = useState(0);
  useEffect(() => auth ? onAuthStateChanged(auth, setUser) : undefined, []);
  useEffect(() => user && db ? onSnapshot(doc(db, 'users', user.uid), s => setData(s.data() || {}), () => setMsg('Data akun gagal dimuat. Cek Firestore Rules.')) : undefined, [user]);
  useEffect(() => { try { setCount(Object.values<number>(JSON.parse(sessionStorage.getItem('cart') || '{}')).reduce((a, b) => a + b, 0)); } catch {} }, []);

  const form = (fn: (v: (k: string) => string) => Promise<string>) => async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const el = e.currentTarget, f = new FormData(el);
    try { setMsg(await fn(k => String(f.get(k) || ''))); el.reset(); }
    catch (x: any) { setMsg(/credential|password/.test(x.code) ? 'Kata sandi salah atau terlalu lemah.' : 'Gagal. Coba lagi.'); }
  };
  const verify = (pass: string) => reauthenticateWithCredential(user!, EmailAuthProvider.credential(user!.email!, pass));
  const hash = async (pin: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(user!.uid + pin)))).map(b => b.toString(16).padStart(2, '0')).join('');
  const save = (v: object) => setDoc(doc(db!, 'users', user!.uid), v, { merge: true });
  const old = <input name="old" type="password" placeholder="Kata sandi sekarang" required />;
  const pin = <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="PIN 6 angka" required />;

  if (!user) return <form className="card" onSubmit={form(async v => {
    await (daftar ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth!, v('e'), v('p')); return '';
  })}><Title n="user" t={daftar ? 'Daftar' : 'Masuk'} />
    <input name="e" type="email" placeholder="Email" required /><input name="p" type="password" placeholder="Kata sandi" minLength={8} required />
    <p role="alert">{msg}</p><div className="row"><button className="btn">{daftar ? 'Daftar' : 'Masuk'}</button><button type="button" className="btn alt" onClick={() => setDaftar(!daftar)}>{daftar ? 'Sudah punya akun' : 'Buat akun'}</button></div></form>;

  return <>
    <div className="card"><h1>{user.displayName || 'Akun saya'}</h1><p>{user.email}</p></div>
    <p role="status">{msg}</p>
    <form className="card" onSubmit={form(async v => { await updateProfile(user, { displayName: v('name').slice(0, 40) }); return 'Nama diubah.'; })}>
      <Title n="edit" t="Ubah nama akun" /><input name="name" placeholder="Nama baru" required /><button className="btn">Simpan</button></form>
    <div className="card"><Title n="wallet" t="Saldo akun" /><div className="price">{rp(data.balance || 0)}</div><p>Deposit belum tersedia, menunggu payment gateway aktif.</p><button className="btn" disabled>Deposit</button></div>
    <div className="card"><Title n="lock" t="Keamanan dan privasi" />
      <details><summary className="row-i"><Icon n="mail" />Ubah email</summary><form onSubmit={form(async v => { await verify(v('old')); await verifyBeforeUpdateEmail(user, v('email')); return 'Cek email baru, klik tautannya untuk konfirmasi.'; })}><input name="email" type="email" placeholder="Email baru" required />{old}<button className="btn">Kirim konfirmasi</button></form></details>
      <details><summary className="row-i"><Icon n="lock" />Ubah password</summary><form onSubmit={form(async v => { await verify(v('old')); await updatePassword(user, v('new')); return 'Password diubah.'; })}>{old}<input name="new" type="password" minLength={8} placeholder="Password baru" required /><button className="btn">Simpan</button></form></details>
      <details><summary className="row-i"><Icon n="pin" />{data.pinHash ? 'Ganti PIN' : 'Tambahkan PIN'}</summary><form onSubmit={form(async v => { await verify(v('old')); await save({ pinHash: await hash(v('pin')) }); return 'PIN disimpan.'; })}>{pin}{old}<button className="btn">Simpan PIN</button></form></details>
      {data.pinHash && <details><summary className="row-i"><Icon n="pin" />Hapus PIN</summary><form onSubmit={form(async v => { await verify(v('old')); await save({ pinHash: deleteField() }); return 'PIN dihapus.'; })}>{old}<button className="btn alt">Hapus PIN</button></form></details>}
    </div>
    <div className="card"><Title n="bag" t={`Keranjang (${count})`} /><a className="btn" href={count ? '/#keranjang' : '/#produk'}>{count ? 'Buka keranjang' : 'Mulai belanja'}</a></div>
    <button className="btn alt" onClick={() => signOut(auth!)}>Keluar</button>
  </>;
}
