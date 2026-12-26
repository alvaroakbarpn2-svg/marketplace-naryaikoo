import { timingSafeEqual } from 'crypto';
import { fs, missing, sync } from '@/lib/server';

export async function POST(req: Request) {
  if (missing().length) return new Response(null, { status: 503 });
  const a = Buffer.from(req.headers.get('x-callback-token') || ''), b = Buffer.from(process.env.XENDIT_WEBHOOK_TOKEN!);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return new Response(null, { status: 401 });
  const id = (await req.json().catch(() => null))?.data?.payment_request_id;
  if (!id) return Response.json({ ignored: true });
  if (typeof id !== 'string') return Response.json({ ignored: true });
  const data = (await fs().collection('orders').where('xendit_id', '==', id).limit(1).get()).docs[0]?.data();
  if (!data) return Response.json({ ignored: true });
  try { await sync(data); } catch { return new Response(null, { status: 500 }); } // Xendit akan mengirim ulang
  return Response.json({ ok: true });
}
