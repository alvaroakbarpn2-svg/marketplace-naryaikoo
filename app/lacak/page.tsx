'use client';
import { useState } from 'react';
export default function Lacak() {
  const [msg, setMsg] = useState('');
  return <form className="card" onSubmit={e => {
    e.preventDefault();
    const id = String(new FormData(e.currentTarget).get('id')).match(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0];
    if (id) location.assign('/order/' + id); else setMsg('ID pesanan tidak valid. Salin ID lengkap dari halaman pesanan.');
  }}><h1>Lacak pesanan</h1><input name="id" aria-label="ID pesanan" placeholder="Tempel ID pesanan" required /><p role="alert">{msg}</p><button className="btn">Lacak</button></form>;
}
