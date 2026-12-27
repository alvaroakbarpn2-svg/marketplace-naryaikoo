'use client';
import { useCallback, useEffect, useState } from 'react';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { db, rp } from '@/lib/db';
import { shrink } from '@/lib/cart';

export default function TokoAdmin() {
  const [banners, setB] = useState<string[]>(['', '']), [promos, setP] = useState<any[]>([]), [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    try {
      const s = await getDoc(doc(db!, 'settings', 'banners'));
      if (s.exists()) setB(s.data().items);
      setP((await getDocs(collection(db!, 'promos'))).docs.map(d => ({ ...d.data(), code: d.id })));
    } catch { setMsg('Gagal memuat. Publish ulang firestore.rules.'); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const run = (p: Promise<unknown>, ok: string) => p.then(() => { setMsg(ok); load(); }, () => setMsg('Gagal menyimpan. Publish ulang firestore.rules.'));
  const change = (i: number, value: string) => { const items = [...banners]; items[i] = value; run(setDoc(doc(db!, 'settings', 'banners'), { items }), 'Banner disimpan.'); };
  return <><p role="status">{msg}</p>
    <div className="card"><h2>Ubah banner</h2>{[0, 1].map(i => <div key={i}><b>Banner {i + 1}</b><img className="banner" src={banners[i] || `/banner${i + 1}.jpg`} alt={'Banner ' + (i + 1)} />
      <input type="file" accept="image/*" aria-label={'Ganti banner ' + (i + 1)} onChange={async e => { const f = e.target.files?.[0]; if (f) try { change(i, await shrink(f, 1400)); } catch { setMsg('Gambar tidak bisa dibaca.'); } }} />
      {banners[i] && <button className="btn alt" onClick={() => change(i, '')}>Kembalikan banner awal</button>}</div>)}</div>
    <form className="card" onSubmit={e => {
      e.preventDefault(); const el = e.currentTarget, f = new FormData(el);
      const code = String(f.get('code')).trim().toUpperCase(), type = String(f.get('type')), value = Number(f.get('value'));
      if (type === 'persen' && value > 90) return setMsg('Potongan persen maksimal 90.');
      run(setDoc(doc(db!, 'promos', code), { type, value, expires: String(f.get('expires')) }).then(() => el.reset()), 'Kode promo dibuat.');
    }}><h2>Buat kode promo</h2>
      <input name="code" placeholder="Kode promo, mis. 1JANUARI" pattern="[A-Za-z0-9]{3,20}" title="3-20 huruf atau angka" required />
      <select name="type" aria-label="Jenis potongan"><option value="persen">Persen (%)</option><option value="rupiah">Rupiah (Rp)</option></select>
      <input name="value" type="number" min={1} placeholder="Jumlah potongan" required />
      <label>Berlaku sampai tanggal<input name="expires" type="date" required /></label><button className="btn">Buat</button></form>
    {promos.map(p => <div className="card row" key={p.code}><b>{p.code}</b>{p.type === 'persen' ? p.value + '%' : rp(p.value)} · sampai {p.expires}
      <button className="btn alt" onClick={() => { if (confirm('Hapus kode ' + p.code + '?')) run(deleteDoc(doc(db!, 'promos', p.code)), 'Kode dihapus.'); }}>Hapus</button></div>)}
  </>;
}
