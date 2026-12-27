import { fs, missing, sync, testMode, buatqris } from '@/lib/server';
type C = { params: Promise<{ id: string }> };
const find = async (c: C): Promise<any> => {
  const { id } = await c.params;
  return missing().length || !/^[0-9a-f-]{36}$/i.test(id) ? null : (await fs().collection('orders').doc(id).get()).data();
};

export async function GET(_: Request, c: C) {
  let o = await find(c);
  if (!o) return Response.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
  try { o = await sync(o); } catch (e) { console.error(e); }
  const { id, status, total, items, expires_at, delivered } = o;
  const qr = status === 'PENDING' ? o.qr_url : null, pay_amount = o.pay_amount;
  return Response.json({ id, status, total, items, expires_at, delivered, pay_amount, qr, test: testMode() });
}
// Simulasi bayar, hanya aktif dengan key development
export async function POST(_: Request, c: C) {
  const o = await find(c);
  if (!testMode() || !o?.pay_id || o.status !== 'PENDING') return new Response(null, { status: 403 });
  try { await buatqris({ action: 'test_pay', id: o.pay_id, transaction_id: o.pay_id, test: '1' });
    await fs().collection('orders').doc(o.id).update({ checked_at: 0 }); return Response.json({ ok: true }); }
  catch (e: any) { return Response.json({ error: e.message }, { status: 502 }); }
}
