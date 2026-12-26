import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

export const missing = () => ['FIREBASE_SERVICE_ACCOUNT','XENDIT_SECRET_KEY','XENDIT_WEBHOOK_TOKEN'].filter(k => !process.env[k]);
const app = () => getApps()[0] || initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!)) });
export const fs = () => getFirestore(app());
export const userId = async (req: Request) => {
  const t = req.headers.get('authorization')?.replace('Bearer ', '');
  return t ? getAuth(app()).verifyIdToken(t).then(u => u.uid, () => null) : null;
};
export const testMode = () => !!process.env.XENDIT_SECRET_KEY?.startsWith('xnd_development_');

export async function xendit(path: string, body?: object) {
  const r = await fetch('https://api.xendit.co/v3/payment_requests' + path, {
    method: body ? 'POST' : 'GET', cache: 'no-store',
    headers: { Authorization: 'Basic ' + Buffer.from(process.env.XENDIT_SECRET_KEY + ':').toString('base64'), 'api-version': '2024-11-11', 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.message || 'Xendit ' + r.status);
  return j;
}

// Status hanya berubah berdasarkan jawaban langsung dari Xendit.
export async function sync(o: any) {
  if (o.status === 'PAID' || !o.xendit_id) return o;
  const p = await xendit('/' + o.xendit_id);
  let status = o.status;
  if (p.status === 'SUCCEEDED' && p.reference_id === o.id && Number(p.request_amount) === o.total && p.currency === 'IDR') status = 'PAID';
  else if (p.status === 'EXPIRED' || Date.parse(o.expires_at) < Date.now()) status = 'EXPIRED';
  else if (p.status === 'FAILED' || p.status === 'CANCELED') status = 'FAILED';
  if (status === o.status) return o;
  const patch = { status, ...(status === 'PAID' && { paid_at: new Date().toISOString() }) };
  const ref = fs().collection('orders').doc(o.id);
  return fs().runTransaction(async t => {
    const now = (await t.get(ref)).data()!;
    if (now.status === 'PAID') return now;
    t.update(ref, patch);
    return { ...now, ...patch };
  });
}
