'use client';
import { use, useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db, rp } from '@/lib/db';
import Buy from '@/components/Buy';
export default function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params), [p, setP] = useState<any>(null), [msg, setMsg] = useState('Memuat...');
  useEffect(() => { if (db) getDoc(doc(db, 'products', id)).then(s => s.exists() ? setP({ ...s.data(), id }) : setMsg('Produk tidak ditemukan.'), () => setMsg('Produk gagal dimuat.')); }, [id]);
  if (!p) return <p>{msg}</p>;
  return <article className="card">{p.photo && <img style={{ width: '100%', borderRadius: 18 }} src={p.photo} alt={p.name} />}
    <small>{p.category} · {p.status || (p.available ? 'Tersedia' : 'Habis')}</small><h1>{p.name}</h1><div className="price">{rp(p.price)}</div>
    <p style={{ whiteSpace: 'pre-wrap' }}>{p.description}</p><Buy p={p} /></article>;
}
