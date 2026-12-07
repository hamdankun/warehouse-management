# WMS Terminal Kargo — Garuda Logistics (prototype)

Prototype frontend WMS untuk terminal kargo **airport-to-airport** Garuda Logistics. CargoFlash (nGen) tetap menjadi sistem utama untuk AWB, jadwal, tarif, dan pendapatan; WMS ini adalah lapisan eksekusi di lapangan dan terhubung ke CargoFlash lewat API.

Data contoh disimpan di browser (tanpa backend). CargoFlash **disimulasikan** oleh `src/lib/cargoflash.ts`; endpoint di sana adalah asumsi sampai dokumentasi API resmi diterima.

## Lima fitur

| # | Fitur | Halaman |
|---|---|---|
| 1 | Penerimaan kargo per koli (scan, checklist dokumen per komoditas) | `/acceptance`, `/mobile` |
| 2 | Penjaga kebocoran pendapatan (selisih berat) | `/weight-discrepancy` |
| 3 | Pemantau cut-off penerbangan dan lama simpan | `/cutoff`, `/` |
| 4 | Kontrol pengeluaran dan serah terima | `/release` |
| 5 | Kejadian dan kerusakan, berkas klaim | `/exceptions` |

Rincian dan alasan tiap fitur: [`USULAN-FITUR.md`](USULAN-FITUR.md). Rencana implementasi: [`docs/superpowers/plans/`](docs/superpowers/plans/).

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # logika domain kargo (src/lib/cargo.ts), node:test
npm run build
```

Login demo: kata sandi `demo123`, pilih salah satu akun di halaman login (mis. `budi@garuda.test`, `maya@garuda.test`). Ikon di pojok kanan atas mengembalikan data contoh.

## Struktur

- `src/lib/cargo.ts` — logika murni (berat tertagih, status cut-off, biaya simpan, blokir serah terima) dan `cargo.test.ts`.
- `src/lib/cargo-types.ts`, `cargo-seed.ts` — model dan data contoh (AWB, koli, penerbangan, kejadian).
- `src/lib/cargoflash.ts` — kontrak dan pembangun pesan ke CargoFlash; semua kiriman lewat antrean idempoten di `store.ts`.
- `src/lib/store.ts` — state zustand + aksi.

## Asumsi yang perlu dikonfirmasi

Pembagi volumetrik 6000, batas berisiko 60 menit, masa gratis simpan 24 jam, tarif simpan Rp 500/kg/hari, dan cut-off 3 jam sebelum berangkat adalah angka awal (dapat diubah di Pengaturan, kecuali cut-off yang tersimpan per penerbangan di data contoh).
