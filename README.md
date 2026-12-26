# Marketplace Naryaikoo: panduan dari nol

## 1. Buat akun
GitHub, Netlify, Firebase (console.firebase.google.com), Xendit.

## 2. Firebase
1. **Add project** (Analytics boleh dimatikan).
2. **Authentication > Get started > Email/Password** > Enable > Save.
3. **Firestore Database > Create database** > lokasi Jakarta (asia-southeast2) > production mode.
4. Tab **Rules**: hapus isinya, tempel seluruh `firestore.rules` > **Publish**.
5. **Authentication > Users > Add user** (akun admin), lalu salin **User UID**.
6. **Firestore > Data > Start collection** `admins` > **Document ID** = UID tadi > tambah field `aktif` (boolean, true) > Save.
7. **Project settings > General > Your apps > ikon </>** > daftarkan app. Catat apiKey, authDomain, projectId, appId.
8. **Project settings > Service accounts > Generate new private key**. File JSON ini RAHASIA: jangan diunggah ke GitHub atau dikirim ke siapa pun.

## 3. Kunci Xendit (mode uji dulu)
1. Di dashboard Xendit, aktifkan **Test Mode**.
2. **Settings > Developers > API Keys** > buat secret key dengan izin **Write** untuk Money-in. Hasilnya diawali `xnd_development_`.
3. **Settings > Developers > Webhooks**: salin **Webhook verification token**.

## 4. Unggah ke GitHub
Ekstrak ZIP, lalu unggah SEMUA isinya ke repo (**Add file > Upload files** > Commit). Lebih aman dari laptop, karena HP sering tidak bisa mengunggah folder. Pastikan folder `app`, `components`, `lib`, `public` ada.

## 5. Netlify
**Add new project > Import an existing project** > pilih repo (atau pakai situs yang sudah tersambung). **Project configuration > Environment variables**, isi:

- `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_APP_ID` (dari langkah 2.7)
- `FIREBASE_SERVICE_ACCOUNT`: buka file JSON, salin SEMUA isinya
- `XENDIT_SECRET_KEY`, `XENDIT_WEBHOOK_TOKEN`
- `PROMO_PERCENT` (opsional)

Lalu **Deploys > Trigger deploy**.

## 6. Pasang webhook
Di halaman Webhooks Xendit, pada bagian Payments API / Payment Request (status pembayaran berhasil, gagal, kedaluwarsa), isi:
`https://NAMA-SITUS.netlify.app/api/webhooks/xendit` lalu **Test and Save**.
Token salah menghasilkan 401.

## 7. Uji satu pesanan
1. Buka `/admin`, login, tambah produk harga 10000.
2. Buka halaman utama > **Beli** > isi nama dan WhatsApp > **Bayar dengan QRIS**.
3. Di halaman QR klik **Simulasikan pembayaran (mode uji)**. Jangan scan QR uji dengan uang asli.
4. Tunggu sampai muncul **Lunas**, cek di `/admin`, lalu centang **Sudah dikirim**.
5. Cek log pengiriman webhook di Xendit: harus 200.

Gagal? Lihat **Netlify > Logs > Functions**.

## 8. SEBELUM pembayaran asli (syarat merchant)
- Lengkapi verifikasi akun/bisnis Xendit (identitas dan dokumen sesuai jenis usaha) dan pastikan channel **QRIS** aktif. Persetujuan ditentukan Xendit dan butuh waktu.
- Jelaskan jujur produkmu. Penjualan item/mata uang game bisa ditinjau ketat atau ditolak, dan harus mematuhi aturan Garena dan Roblox.
- Setelah disetujui: matikan Test Mode, buat key live (`xnd_production_`), ganti XENDIT_SECRET_KEY dan XENDIT_WEBHOOK_TOKEN di Netlify, pasang webhook di mode live, Redeploy, lalu coba nominal kecil.

## Catatan
- QRIS berlaku 30 menit. Refund dilakukan manual.
- Belum ada pembatas spam checkout dan fitur lupa kata sandi.

## Promo 1JANUARI
Di Netlify tambahkan variabel `PROMO_PERCENT` (mis. `10` = 10%), lalu Redeploy. Berlaku hanya bulan Januari (WIB). Ganti banner: timpa `public/banner1.jpg` atau `banner2.jpg`.
