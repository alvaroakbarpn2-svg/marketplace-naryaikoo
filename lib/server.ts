import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

export const missing = () => ['FIREBASE_SERVICE_ACCOUNT', 'BUATQRIS_ACCOUNT_ID', 'BUATQRIS_SECRET_TOKEN', 'BUATQRIS_SIGNING_SECRET'].filter(k => !process.env[k]);
const app = () => getApps()[0] || initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!)) });
export const fs = () => getFirestore(app());
export const userId = async (req: Request) => {
  const t = req.headers.get('authorization')?.replace('Bearer ', '');
  return t ? getAuth(app()).verifyIdToken(t).then(u => u.uid, () => null) : null;
};
export const testMode = () => process.env.BUATQRIS_TEST === '1';

export async function buatqris(params: Record<string, string>) {
  const r = await fetch('https://app.buatqris.site/api', {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0 NaryaikooShop' },
    body: new URLSearchParams({ ...params, account_id: process.env.BUATQRIS_ACCOUNT_ID!, secret_token: process.env.BUATQRIS_SECRET_TOKEN! }),
  });
  const j = await r.json();
  if (!r.ok || j.success === false) throw new Error(j.message || 'HTTP ' + r.status);
  return j;
}

export async function setStatus(id: string, status: string) {
  const ref = fs().collection('orders').doc(id);
  return fs().runTransaction(async t => {
    const now = (await t.get(ref)).data()!;
    if (now.status === 'PAID' || now.status === status) return now;
    const patch = { status, ...(status === 'PAID' && { paid_at: new Date().toISOString() }) };
    t.update(ref, patch);
    return { ...now, ...patch };
  });
}

// Cadangan kalau webhook terlambat. BuatQris membatasi cek status 1x per 20 detik.
export async function sync(o: any) {
  if (o.status !== 'PENDING' || !o.pay_id || Date.now() - (o.checked_at || 0) < 21000) return o;
  await fs().collection('orders').doc(o.id).update({ checked_at: Date.now() });
  const s = (await buatqris({ action: 'api_check_status', transaction_id: o.pay_id })).data?.status;
  if (s === 'success') return setStatus(o.id, 'PAID');
  if (s === 'failed') return setStatus(o.id, 'FAILED');
  if (s === 'expired' || Date.parse(o.expires_at) < Date.now()) return setStatus(o.id, 'EXPIRED');
  return o;
}
