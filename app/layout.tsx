import './globals.css';
import CartLink from '@/components/CartLink';
import Nav from '@/components/Nav';
export const metadata = { metadataBase: new URL('https://naryaikooshop.vercel.app'), openGraph: { title: 'Marketplace Naryaikoo', description: 'Hosting, Free Fire, dan Roblox. Bayar pakai QRIS.', url: '/', type: 'website' as const, images: ['/banner1.jpg'] }, twitter: { card: 'summary_large_image' as const, images: ['/banner1.jpg'] }, metadataBase: new URL('https://naryaikooshop.vercel.app'), openGraph: { title: 'Marketplace Naryaikoo', description: 'Hosting, Free Fire, dan Roblox. Bayar pakai QRIS.', url: '/', type: 'website' as const, images: ['/banner1.jpg'] }, twitter: { card: 'summary_large_image' as const, images: ['/banner1.jpg'] }, title: 'Marketplace Naryaikoo', description: 'Hosting, Free Fire, dan Roblox. Bayar pakai QRIS.' };
export default function L({ children }: { children: React.ReactNode }) {
  return <html lang="id"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@500;800&display=swap" /></head><body>
    <header><a href="/" className="brand"><img src="/avatar.jpg" alt="" /><span><small>Marketplace</small><strong>Naryaikoo</strong></span></a>
      <nav><CartLink /><a className="social wa" aria-label="WhatsApp" href="https://wa.me/62882022464625" target="_blank"><svg viewBox="0 0 24 24"><path d="M4 20l1.300-4A8 8 0 1 1 8 18.700zM9 8c0 4 3 7 7 7l1-2-3-1-1 1c-1-.5-2-1.500-2.500-2.500l1-1-1-3z"/></svg></a><a className="social" aria-label="TikTok" href="https://www.tiktok.com/@naryaikooo" target="_blank"><svg viewBox="0 0 24 24"><path d="M14 3v12a4 4 0 1 1-4-4M14 3c.5 3 2.500 5 5 5"/></svg></a></nav></header>
    <main>{children}</main><Nav /></body></html>;
}
