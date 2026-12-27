'use client';
import { useEffect, useState } from 'react';
import { getCart } from '@/lib/cart';
import Icon from './Icon';
export default function CartLink() {
  const [n, setN] = useState(0);
  useEffect(() => { const f = () => setN(Object.values(getCart()).reduce((a, b) => a + b, 0)); f(); addEventListener('cart', f); return () => removeEventListener('cart', f); }, []);
  return <a className="social cart" href="/keranjang" aria-label={`Keranjang, ${n} barang`}><Icon n="bag" />{n > 0 && <b>{n}</b>}</a>;
}
