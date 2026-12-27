'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/db';
import Icon from './Icon';

export default function Nav() {
  const path = usePathname(), [user, setUser] = useState(false);
  useEffect(() => auth ? onAuthStateChanged(auth, u => { setUser(!!u); if (u && db) setDoc(doc(db, 'users', u.uid), { lastSeen: Date.now() }, { merge: true }).catch(() => {}); }) : undefined, []);
  if (path.startsWith('/admin')) return null;
  const on = (p: string) => path === p ? 'page' as const : undefined;
  return <nav className="bottom" aria-label="Menu utama">
    <div className="side">
      <a href="/" aria-current={on('/')}><Icon n="home" />Home</a>
      <a href="/#cari" onClick={() => document.querySelector<HTMLInputElement>('#cari input')?.focus({ preventScroll: true })}><Icon n="search" />Search</a>
    </div>
    <div className="mid"><svg viewBox="0 0 110 72" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0C24 0 20 42 55 42S86 0 110 0V72H0Z" /></svg>
      <a href="/riwayat" aria-current={on('/riwayat')}><span><Icon n="history" /></span>Riwayat transaksi</a></div>
    <div className="side">
      <a href="/lacak" aria-current={on('/lacak')}><Icon n="track" />Lacak pesanan</a>
      <a href="/akun" aria-current={on('/akun')}><Icon n="user" />{user ? 'Akun' : 'Daftar/Masuk'}</a>
    </div>
  </nav>;
}
