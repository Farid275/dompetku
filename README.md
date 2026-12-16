# Dompetku

**[Buka aplikasinya](https://farid275.github.io/dompetku/)**

Catat uang masuk dan keluar dengan satu kalimat, lalu lihat sisa uangmu bulan ini. Dibuat dengan **React** dan **Vite**, tanpa backend: semua data tersimpan di browser (localStorage).

![Tampilan Dompetku](docs/screenshot.png)

## Fitur

- **Catat cepat**: tulis `makan siang 25rb kemarin`, tekan Enter. Nominal, kategori, dan tanggalnya dibaca dari kalimat.
- **Sisa bulan ini**: satu angka utama, ditambah perkiraan belanja aman per hari sampai akhir bulan.
- **Laju pengeluaran**: grafik pengeluaran yang menumpuk hari demi hari, dibandingkan dengan bulan sebelumnya pada tanggal yang sama.
- **Anggaran per kategori**: batas langsung diketik di tabel, dengan peringatan saat hampir habis atau terlewati.
- **Transaksi**: dikelompokkan per tanggal, bisa dicari, disaring, diubah, dan dihapus. Semua perubahan bisa dibatalkan.
- **Ekspor dan impor CSV**: berkas yang sama aman diimpor dua kali, tidak ada data yang dobel.
- **Gerakan halus**: pindah halaman, pindah bulan, serta tambah dan hapus transaksi memakai View Transitions API tanpa pustaka tambahan, dan mati sendiri kalau perangkat meminta gerakan dikurangi.
- **Mode terang dan gelap** lewat tombol di bagian atas (atau ikuti pengaturan perangkat), navigasi bawah di HP, dan bisa dipakai dengan keyboard (`N` untuk mencatat).

## Warna

| Peran | Warna |
| --- | --- |
| Utama, aksen, latar ringan | `#0F766E`, `#14B8A6`, `#E6F4F1` |
| Uang masuk, uang keluar, batas anggaran | `#16A34A`, `#DC2626`, `#D97706` |
| Teks, garis, latar, permukaan | `#0F172A`, `#E2E8F0`, `#F8FAFC`, `#FFFFFF` |

Warna hijau, merah, dan amber untuk teks dibuat sedikit lebih gelap supaya kontrasnya minimal 4,5:1. Warna arus kas selalu ditemani tanda `+`, `−`, atau ikon.

## Teknologi

React 19, Vite, Recharts, dan CSS biasa dengan CSS variables. Font Hanken Grotesk ikut dibundel, jadi tidak ada permintaan ke server lain.

## Menjalankan di komputer sendiri

Butuh [Node.js](https://nodejs.org) versi 22 ke atas.

```bash
git clone https://github.com/Farid275/dompetku.git
cd dompetku
npm install
npm run dev
```

Menjalankan tes untuk perhitungan, pembaca kalimat, dan CSV:

```bash
npm test
```

## Deploy

`npm run build` menghasilkan folder `dist/` berisi berkas statis. Alamat di dalamnya relatif, jadi bisa dipasang di domain sendiri maupun subfolder.

| Hosting | Pengaturan |
| --- | --- |
| Vercel / Netlify / Cloudflare Pages | Build command `npm run build`, output directory `dist` |
| GitHub Pages | `npm run deploy` (mengirim `dist` ke branch `gh-pages`) |

Tidak perlu environment variable atau aturan pengalihan halaman.

## Struktur folder

```
src/
├── App.jsx           # state utama, simpan, hapus, batalkan
├── components/       # halaman (Overview, Ledger, Budget) dan bagiannya
├── hooks/            # useLocalStorage, useRoute, useTheme, useInView
├── lib/
│   ├── parse.js      # kalimat -> transaksi
│   ├── finance.js    # perhitungan bulanan dan anggaran
│   ├── csv.js        # ekspor dan impor
│   ├── format.js     # Rupiah dan tanggal
│   └── transition.js # gerakan antar tampilan
└── data/             # kategori dan data contoh
test/                 # tes untuk lib/
```
