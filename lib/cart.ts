export type Cart = Record<string, number>;
export const getCart = (): Cart => { try { return JSON.parse(localStorage.getItem('cart') || '{}'); } catch { return {}; } };
export const saveCart = (c: Cart) => { try { localStorage.setItem('cart', JSON.stringify(c)); } catch {} dispatchEvent(new Event('cart')); };
export const addCart = (id: string) => { const c = getCart(); c[id] = Math.min((c[id] || 0) + 1, 99); saveCart(c); };
export async function shrink(file: File, max = 700) {
  const img = await createImageBitmap(file), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}
