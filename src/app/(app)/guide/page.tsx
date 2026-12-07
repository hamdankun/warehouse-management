import { PageHeader } from "@/components/wms/page-header"

const STEPS: { judul: string; isi: string[] }[] = [
  { judul: "1. Penerimaan kargo (menu Penerimaan kargo, atau aplikasi mobile)", isi: ["Pilih AWB, lalu pindai setiap koli (nomor koli diawali nomor AWB). Isi berat dan dimensi, pilih zona, dan lampirkan foto bila perlu.", "Centang dokumen wajib sesuai komoditas (misalnya MSDS untuk barang berbahaya). Penerimaan hanya bisa diselesaikan bila semua koli lengkap dan dokumen wajib ada.", "Bila kargo tidak memenuhi syarat, isi alasan lalu pilih Tolak untuk mengembalikannya."] },
  { judul: "2. Selisih berat (menu Selisih berat)", isi: ["Berat tertagih = yang terbesar antara berat aktual dan berat volumetrik, dibulatkan ke atas per 0,5 kg.", "AWB dengan selisih positif ditandai merah. Kirim selisih ke CargoFlash satu kali per AWB. Koli tanpa dimensi diberi lencana dan tidak bisa dikirim."] },
  { judul: "3. Cut-off penerbangan (menu Cut-off penerbangan)", isi: ["Setiap penerbangan menampilkan hitung mundur dan status tiap AWB: Aman, Berisiko, Terlewat, Siap, atau Berangkat.", "Tabel lama simpan menunjukkan sisa masa gratis dan biaya simpan berjalan. Parameter dapat diubah Admin sistem di Pengaturan."] },
  { judul: "4. Serah terima (menu Pengeluaran & serah terima)", isi: ["Pilih AWB yang sudah tiba. Isi nama dan identitas penerima, tandai dokumen yang ditunjukkan, dan konfirmasi tanda tangan.", "Rilis ditahan bila koli tidak lengkap, ada kejadian yang menahan kargo, atau dokumen belum lengkap. Semua alasan ditampilkan sekaligus."] },
  { judul: "5. Kejadian dan kerusakan (menu Kejadian & kerusakan)", isi: ["Catat kejadian dengan foto bukti (wajib), penyebab, dan batas waktu penyelesaian. Centang Tahan kargo bila serah terima harus diblokir.", "Kejadian yang melewati SLA dieskalasi otomatis dan menghasilkan notifikasi. Ikon dokumen membuka berkas klaim yang bisa dicetak."] },
  { judul: "Integrasi CargoFlash (menu Integrasi CargoFlash)", isi: ["Semua pengiriman ke CargoFlash lewat antrean. Bila CargoFlash offline (saklar simulasi), pesan antre dan dicoba ulang dengan kunci yang sama sehingga tidak terkirim ganda.", "Endpoint yang tampil adalah asumsi sampai dokumentasi API CargoFlash diterima."] },
]
export default function PanduanPage() {
  return (
    <>
      <PageHeader title="Panduan pengguna" desc="Alur singkat lima fitur terminal kargo. Login demo memakai kata sandi demo123; ganti peran lewat pilihan di bagian atas." />
      <div className="max-w-3xl space-y-5">{STEPS.map((s) => <section key={s.judul} className="rounded-lg border p-4"><h2 className="mb-2 font-semibold">{s.judul}</h2><ul className="list-disc space-y-1 pl-5 text-sm">{s.isi.map((t) => <li key={t}>{t}</li>)}</ul></section>)}</div>
    </>
  )
}
