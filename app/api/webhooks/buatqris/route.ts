import { createHmac, timingSafeEqual } from 'crypto';
import { fs, missing, setStatus, testMode } from '@/lib/server';

export async function POST(req: Request) {
  if (missing().length) return new Response(null, { status: 503 });
  const raw = await req.text();
  const a = Buffer.from(req.headers.get('x-buatqris-signature') || '');
  const b = Buffer.from('sha256=' + createHmac('sha256', process.env.BUATQRIS_SIGNING_SECRET!).update(raw).digest('hex'));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return new Response(null, { status: 401 });
  const d = JSON.parse(raw);
  const status = ({ 'payment.success': 'PAID', 'payment.expired': 'EXPIRED', 'payment.failed': 'FAILED' } as any)[d.event];
  if (!status || !d.transaction_id) return Response.json({ ignored: true });
  if (d.is_test && !testMode()) return Response.json({ ignored: true });
  const o = (await fs().collection('orders').where('pay_id', '==', String(d.transaction_id)).limit(1).get()).docs[0]?.data();
  if (!o) return Response.json({ ignored: true });
  if (status === 'PAID' && Number(d.amount) !== o.total) return new Response(null, { status: 400 });
  await setStatus(o.id, status);
  return Response.json({ ok: true });
}
