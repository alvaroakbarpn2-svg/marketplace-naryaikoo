# Marketplace Naryaikoo

1. Firebase: aktifkan Email/Password dan Firestore, tempel `firestore.rules`, buat dokumen `admins/UID`.
2. Vercel > Environment Variables: isi sesuai `.env.example`. Empat `NEXT_PUBLIC_` bertipe Config, lainnya Secret. Lalu Redeploy.
3. BuatQris (app.buatqris.site) > Dokumentasi: salin Account ID, Secret Token, Signing Secret. Isi Callback URL 1: `https://NAMA.vercel.app/api/webhooks/buatqris`.
4. Uji dengan `BUATQRIS_TEST=1`, tombol simulasi ada di halaman pesanan. Setelah berhasil, ganti ke `0` dan Redeploy.
5. Promo dan banner: `/admin` > Banner & Promo.
