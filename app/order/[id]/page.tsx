'use client';
import { use, useEffect, useState } from 'react';
import { rp } from '@/lib/db';
const label: any = { PENDING: 'Menunggu pembayaran', PAID: 'Lunas', EXPIRED: 'Kedaluwarsa', FAILED: 'Gagal' };

export default function Pesanan({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [o, setO] = useState<any>(null), [info, setInfo] = useState('');
  useEffect(() => {
    let t: any, live = true;
    const load = async () => {
      const j = await fetch('/api/orders/' + id, { cache: 'no-store' }).then(r => r.json()).catch(() => null);
      if (!live) return;
      if (j) setO(j);
      if (!j || j.status === 'PENDING') t = setTimeout(load, 5000);
    };
    load();
    return () => { live = false; clearTimeout(t); };
  }, [id]);
  if (!o) return <p>Memuat pesanan...</p>;
  if (o.error) return <p>{o.error}</p>;
  const wa = `https://wa.me/62882022464625?text=${encodeURIComponent('Halo, pesanan saya ' + o.id)}`;
  return <div className="card" style={{ maxWidth: 460, margin: 'auto', textAlign: 'center' }}>
    <h1>{label[o.status]}</h1><div className="price">{rp(o.pay_amount || o.total)}</div>
    {o.status === 'PENDING' && <p><b>Bayar tepat sesuai angka ini</b>, sudah termasuk kode unik.</p>}
    {o.items.map((i: any, n: number) => <div key={n}>{i.qty} × {i.name}</div>)}
    {o.qr && <><img src={o.qr} alt="Kode QRIS pembayaran" /><p>Bayar sebelum {new Date(o.expires_at).toLocaleString('id-ID')}. Simpan halaman ini.</p></>}
    {o.status === 'PENDING' && o.test && <button className="btn alt" onClick={async () => { const r = await fetch('/api/orders/' + id, { method: 'POST' }); setInfo(r.ok ? 'Simulasi dikirim, tunggu sebentar.' : 'Simulasi gagal: ' + ((await r.json().catch(() => ({}))).error || r.status)); }}>Simulasikan pembayaran (mode uji)</button>}
    <p>{info}</p>
    {o.status === 'PAID' && <p>{o.delivered ? 'Pesanan sudah dikirim.' : 'Menunggu dikirim manual oleh admin.'}</p>}
    <p>ID: {o.id}</p><a className="btn" href={wa}>Hubungi admin</a>
  </div>;
}
