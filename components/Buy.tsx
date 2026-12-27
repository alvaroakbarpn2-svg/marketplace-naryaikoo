'use client';
import { useState } from 'react';
import { addCart } from '@/lib/cart';
export default function Buy({ p }: { p: any }) {
  const [added, setAdded] = useState(false);
  if (!p.available) return <button className="btn" disabled>{p.status || 'Habis'}</button>;
  return <div className="buy"><button className="btn" onClick={() => { addCart(p.id); location.assign('/keranjang'); }}>Beli</button>
    <button className="btn alt" onClick={() => { addCart(p.id); setAdded(true); }}>{added ? 'Ditambahkan' : 'Tambah ke keranjang'}</button></div>;
}
