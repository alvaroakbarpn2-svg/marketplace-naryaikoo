import { fs, userId, missing, xendit } from '@/lib/server';
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  try { return await checkout(req); }
  catch (e) { console.error(e); return fail('Server belum siap. Admin: cek FIREBASE_SERVICE_ACCOUNT di Vercel dan lihat Logs.', 500); }
}
async function checkout(req: Request) {
  if (missing().length) return fail('Pembayaran belum dikonfigurasi. Admin perlu mengisi: ' + missing().join(', '), 503);
  const b = await req.json().catch(() => null);
  const name = String(b?.name || '').trim().slice(0, 80), wa = String(b?.wa || '').replace(/\D/g, ''), note = String(b?.note || '').slice(0, 300);
  const cart: [string, number][] = Object.entries(b?.cart || {}).map(([k, v]) => [k, Number(v)]);
  if (!name || wa.length < 9 || wa.length > 15) return fail('Isi nama dan nomor WhatsApp dengan benar.');
  if (!cart.length || cart.length > 20 || cart.some(([, q]) => !Number.isInteger(q) || q < 1 || q > 99)) return fail('Keranjang tidak valid.');
  if (cart.some(([id]) => !/^[\w-]{1,100}$/.test(id))) return fail('Keranjang tidak valid.');
  const s = fs();
  const snaps = await s.getAll(...cart.map(([id]) => s.collection('products').doc(id)));
  if (snaps.some(p => !p.exists || !p.data()!.available)) return fail('Ada produk yang sudah tidak tersedia.');
  const items = cart.map(([, qty], n) => { const p = snaps[n].data()!; return { name: String(p.name), price: Number(p.price), qty }; });
  if (items.some(i => !Number.isInteger(i.price) || i.price < 1000)) return fail('Harga produk tidak valid.');
  let total = items.reduce((t, i) => t + i.price * i.qty, 0);
  const promo = String(b?.promo || '').trim().toUpperCase();
  if (promo) {
    const d = /^[A-Z0-9]{3,20}$/.test(promo) ? (await s.collection('promos').doc(promo).get()).data() : null;
    const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10); // tanggal WIB
    if (!d || d.expires < today) return fail('Kode promo tidak berlaku.');
    const off = Math.min(total - 1, d.type === 'persen' ? Math.floor(total * Math.min(d.value, 90) / 100) : Math.floor(d.value));
    items.push({ name: `Potongan promo ${promo}`, price: -off, qty: 1 });
    total -= off;
  }
  if (total > 10_000_000) return fail('Maksimal QRIS Rp10.000.000 per pesanan.');
  const expires_at = new Date(Date.now() + 30 * 60_000).toISOString();
  const id = crypto.randomUUID(), ref = s.collection('orders').doc(id);
  const o = { id };
  await ref.set({ id, user_id: await userId(req), buyer_name: name, buyer_wa: wa, note, items, total, status: 'PENDING', delivered: false, expires_at, created_at: new Date().toISOString() });
  try {
    const p = await xendit('', { reference_id: o.id, type: 'PAY', country: 'ID', currency: 'IDR', request_amount: total, capture_method: 'AUTOMATIC', channel_code: 'QRIS', channel_properties: { expires_at } });
    const qr = p.actions?.find((a: any) => a.descriptor === 'QR_STRING')?.value;
    if (!qr) throw new Error('QR tidak diterima');
    await ref.update({ xendit_id: p.payment_request_id, qr_string: qr });
    return Response.json({ id: o.id });
  } catch (e) {
    console.error(e);
    await ref.update({ status: 'FAILED' });
    return fail('Xendit menolak pembayaran. Admin: cek API key dan aktivasi QRIS.', 502);
  }
}
