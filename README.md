# Dompetku — Dashboard Keuangan Pribadi

Aplikasi web untuk mencatat pemasukan dan pengeluaran, lalu melihat ringkasannya dalam bentuk kartu dan grafik. Dibuat dengan **React** dan **Vite**, tanpa backend: semua data tersimpan di browser (localStorage).

![Tampilan Dompetku](docs/screenshot.png)

## Fitur

- **Ringkasan per bulan** — saldo total, pemasukan, pengeluaran, dan rasio tabungan, lengkap dengan perbandingan terhadap bulan sebelumnya.
- **Tambah, edit, hapus transaksi** — dengan validasi input dan tombol *Batalkan* setelah menghapus.
- **Filter & pencarian** — berdasarkan jenis, kategori, dan kata kunci catatan.
- **Grafik** — donat pengeluaran per kategori dan batang tren pemasukan vs pengeluaran 6 bulan terakhir (Recharts).
- **Ekspor CSV** — unduh daftar transaksi yang sedang difilter, bisa dibuka di Excel / Google Sheets.
- **Mode gelap** — mengikuti pengaturan sistem, bisa diganti manual, dan pilihan diingat.
- **Responsif** — nyaman dipakai di desktop maupun ponsel.
- **Data contoh** — dashboard langsung terisi saat pertama dibuka; bisa di-reset kapan saja.

## Teknologi

| Bagian | Yang dipakai |
| --- | --- |
| UI | React 19 (function components + hooks) |
| Build tool | Vite |
| Grafik | Recharts |
| Penyimpanan | localStorage lewat custom hook `useLocalStorage` |
| Styling | CSS biasa dengan CSS variables untuk tema terang/gelap |
| Format angka | `Intl.NumberFormat` (Rupiah, locale `id-ID`) |

## Menjalankan di komputer sendiri

Butuh [Node.js](https://nodejs.org) versi 20 ke atas.

```bash
git clone <url-repo-ini>
cd dompetku
npm install
npm run dev
```

Lalu buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

Untuk membuat versi produksi:

```bash
npm run build
npm run preview
```

## Struktur folder

```
src/
├── App.jsx                  # state utama: transaksi, periode, edit, tema
├── components/
│   ├── SummaryCards.jsx     # kartu ringkasan + perbandingan bulan lalu
│   ├── TransactionForm.jsx  # form tambah / edit dengan validasi
│   ├── TransactionList.jsx  # daftar, filter, pencarian, ekspor CSV
│   ├── CategoryChart.jsx    # donat pengeluaran per kategori
│   └── TrendChart.jsx       # grafik batang 6 bulan
├── hooks/useLocalStorage.js # state yang tersimpan otomatis
├── data/                    # daftar kategori dan data contoh
└── utils/format.js          # format Rupiah, tanggal, bulan
```

## Yang saya pelajari

- Memisahkan state global (di `App`) dari state lokal komponen (filter, isi form).
- Menurunkan data turunan dengan `useMemo` alih-alih menyimpannya sebagai state terpisah.
- Membuat custom hook yang aman ketika data localStorage rusak atau tidak tersedia.
- Menangani tanggal lokal dengan benar (menghindari `toISOString()` yang menggeser zona waktu).
- Tema terang/gelap dengan CSS variables yang juga dipakai oleh grafik.

## Rencana pengembangan

- Anggaran (budget) per kategori dengan peringatan saat hampir habis.
- Impor CSV dari mutasi rekening.
- Sinkronisasi ke backend (mis. Supabase) agar data bisa dibuka di banyak perangkat.
