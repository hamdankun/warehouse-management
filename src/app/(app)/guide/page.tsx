import Link from "next/link"
import { PageHeader } from "@/components/wms/page-header"
import { accessMatrix, ROLES } from "@/lib/mock"

type Sec = {
  id: string; judul: string; menu?: string; href?: string; ringkas: string
  langkah?: string[]; aturan?: string[]; catatan?: string[]
}

const FITUR: Sec[] = [
  {
    id: "penerimaan", judul: "1. Penerimaan kargo per koli", menu: "Penerimaan kargo", href: "/acceptance",
    ringkas: "Setiap koli (pieces) dari sebuah AWB dipindai satu per satu, ditimbang, diukur, dan ditempatkan di zona. AWB baru dianggap diterima bila semua koli lengkap dan dokumen wajib sesuai komoditas ada.",
    langkah: [
      "Buka menu Penerimaan kargo. Filter per penerbangan di kanan atas bila daftar panjang, lalu klik baris AWB untuk membuka panel penerimaan.",
      "Isi kolom nomor koli. Format yang sah adalah nomor AWB diikuti -P dan dua digit, misalnya 126-12345675-P01. Kolom sudah terisi nomor koli berikutnya; scanner barcode dapat mengisinya langsung. Tekan Enter untuk memindai.",
      "Isi berat aktual (kg) dan dimensi panjang × lebar × tinggi (cm). Pilih zona; sistem menyarankan zona sesuai komoditas, misalnya Cool Room untuk kargo mudah rusak dan Area DG untuk barang berbahaya.",
      "Lampirkan foto bila koli tampak rusak atau perlu bukti kondisi. Foto bisa dipilih dengan keyboard maupun kamera ponsel.",
      "Ulangi sampai penghitung koli menunjukkan jumlah penuh (misalnya 10/10).",
      "Centang dokumen wajib pada checklist (tabel di bawah). Setiap centang dan pencabutan centang tercatat di Audit trail.",
      "Klik Selesaikan penerimaan. Status AWB menjadi Diterima dan pesan penerimaan dikirim ke CargoFlash.",
    ],
    aturan: [
      "Nomor koli harus milik AWB itu dan berada dalam rentang 01 sampai jumlah koli AWB. Nomor lain, nomor ganda, atau teks yang tertempel dua kali ditolak tanpa mengubah data.",
      "Satu koli hanya bisa dipindai satu kali. Koli yang sudah dipindai tidak dapat dipindai ulang.",
      "Berat koli wajib lebih dari 0. Dimensi boleh kosong sementara, tetapi AWB akan ditandai Dimensi belum diisi di halaman Selisih berat dan selisihnya tidak bisa dikirim.",
      "Selesaikan penerimaan ditolak bila koli kurang (pesan menyebut jumlah kurangnya) atau dokumen wajib belum dicentang.",
      "Pindai koli, centang dokumen, selesaikan penerimaan, dan tolak hanya bisa dilakukan selagi AWB berstatus Menunggu atau Diterima sebagian. Setelah Diterima, Ditolak, atau Dirilis, AWB terkunci.",
      "Koli kurang yang memang tidak datang dicatat lewat Kejadian & kerusakan (jenis Kurang), bukan dengan memaksa penerimaan.",
    ],
    catatan: [
      "Tolak: bila kargo tidak memenuhi syarat, isi alasan penolakan lalu klik Tolak. Status menjadi Ditolak dan kargo dikembalikan ke pengirim. Alasan wajib diisi.",
      "Dokumen wajib per komoditas: DGR = Shipper's Declaration dan MSDS; AVI = Shipper's Certification for Live Animal dan Live Animal Acceptance Checklist; VAL = catatan khusus valuables pada AWB; PER = dokumen lengkap sebelum penanganan; GEN, PIL, HUM = tidak ada dokumen tambahan di checklist.",
      "Pada ponsel, gunakan Aplikasi mobile (bagian Aplikasi mobile di bawah) agar tombol besar dan mudah ditekan sambil memegang kargo.",
    ],
  },
  {
    id: "selisih", judul: "2. Selisih berat (berat nyata dari lapangan)", menu: "Selisih berat", href: "/weight-discrepancy",
    ringkas: "Membandingkan berat yang dideklarasikan di AWB dengan berat tertagih hasil timbang dan ukur di gudang. Bila kenyataannya lebih berat atau lebih besar, selisihnya dikirim ke CargoFlash. CargoFlash yang menetapkan harga dan menerbitkan tagihan.",
    langkah: [
      "Buka menu Selisih berat. Setiap AWB yang sudah punya koli terpindai muncul dengan berat deklarasi, berat aktual, berat volumetrik, berat tertagih, dan selisih.",
      "Selisih positif ditandai merah. Periksa angkanya dan pastikan dimensi sudah lengkap.",
      "Klik Kirim ke CargoFlash. Selisih dikirim ke modul CRA CargoFlash dan tombol hilang untuk AWB itu.",
    ],
    aturan: [
      "Berat volumetrik = jumlah (panjang × lebar × tinggi dalam cm) dibagi pembagi volumetrik. Pembagi standar 6000 dan dapat diubah Admin sistem di Pengaturan, tab Parameter kargo. Nilai 0 atau negatif ditolak.",
      "Berat tertagih = yang lebih besar antara berat aktual dan berat volumetrik, dibulatkan ke atas per 0,5 kg. Contoh: 10,2 kg menjadi 10,5 kg.",
      "Selisih = berat tertagih dikurangi berat deklarasi. Hanya selisih positif yang dikirim.",
      "Tombol kirim baru muncul setelah AWB berstatus Diterima, supaya yang dikirim adalah angka final. Selama penerimaan belum selesai, lencana menampilkan Menunggu penerimaan selesai.",
      "Koli tanpa dimensi lengkap diberi lencana Dimensi belum diisi dan pengiriman diblokir sampai dimensinya dilengkapi.",
      "Selisih hanya dikirim satu kali per AWB (proteksi dari pengiriman ganda).",
    ],
    catatan: ["Contoh: AWB dideklarasikan 60 kg, aktual 60 kg, tetapi dimensinya setara 120 kg volumetrik. Berat tertagih 120 kg, selisih +60 kg yang sebelumnya tidak tertagih."],
  },
  {
    id: "cutoff", judul: "3. Cut-off penerbangan dan lama simpan", menu: "Cut-off penerbangan", href: "/cutoff",
    ringkas: "Papan per penerbangan keluar yang menunjukkan hitung mundur menuju cut-off dan status siap atau tidaknya tiap AWB, ditambah tabel lama simpan dan biaya simpan berjalan.",
    langkah: [
      "Buka menu Cut-off penerbangan. Setiap penerbangan menampilkan jam berangkat, jam cut-off, dan hitung mundur.",
      "Perhatikan AWB berlabel merah dan kuning: AWB berisiko ditampilkan paling atas.",
      "Selesaikan penerimaan AWB yang masih Menunggu atau Diterima sebagian sebelum cut-off.",
      "Gunakan tabel lama simpan untuk melihat sisa masa gratis dan biaya simpan yang sedang berjalan.",
    ],
    aturan: [
      "Aman: belum siap, cut-off masih lebih dari batas risiko (standar 60 menit).",
      "Berisiko: belum siap dan cut-off tinggal kurang dari batas risiko.",
      "Terlewat: belum siap dan cut-off sudah lewat, tetapi pesawat belum berangkat.",
      "Siap: sudah diterima lengkap dan menunggu penerbangan.",
      "Berangkat: sudah siap dan penerbangan telah berangkat.",
      "Tertinggal: penerbangan sudah berangkat tetapi AWB belum siap. Kargo ini ketinggalan pesawat dan perlu dijadwal ulang; tetap dihitung sebagai AWB berisiko di Dashboard.",
      "Hitung mundur tidak pernah negatif: setelah cut-off tampil Cut-off terlewat, setelah berangkat tampil Sudah berangkat.",
      "Biaya simpan = jumlah hari yang sudah dimulai setelah masa gratis × tarif per kg per hari × berat. Standar: masa gratis 24 jam, tarif Rp 500 per kg per hari. Contoh: 50 jam disimpan, 10 kg, berarti 2 hari × 500 × 10 = Rp 10.000.",
    ],
    catatan: ["Cut-off standar adalah 3 jam sebelum berangkat. Batas risiko, masa gratis, dan tarif simpan dapat diubah Admin sistem di Pengaturan, tab Parameter kargo."],
  },
  {
    id: "serah", judul: "4. Serah terima dan pengeluaran", menu: "Pengeluaran & serah terima", href: "/release",
    ringkas: "Kargo yang sudah tiba baru boleh diserahkan setelah penerima terverifikasi, dokumen ditunjukkan, dan tidak ada hal yang menahan. Biaya simpan dihitung otomatis saat rilis.",
    langkah: [
      "Buka menu Pengeluaran & serah terima dan pilih AWB berstatus Tiba.",
      "Isi nama penerima dan nomor identitas penerima (KTP, SIM, atau kartu pegawai agen).",
      "Tandai dokumen yang ditunjukkan: Delivery Order dan Dokumen izin kepabeanan.",
      "Konfirmasi tanda tangan penerima.",
      "Klik Rilis kargo. Status menjadi Dirilis, biaya simpan dicatat, dan pesan rilis dikirim ke CargoFlash.",
    ],
    aturan: [
      "Hanya AWB berstatus Tiba yang bisa dirilis. AWB yang masih Menunggu, Diterima, Ditolak, atau sudah Dirilis ditolak.",
      "Serah terima ditahan bila: koli belum lengkap (misalnya 9 dari 10), ada kejadian yang menahan kargo dan belum selesai, atau dokumen belum lengkap.",
      "Nama penerima, nomor identitas, dan tanda tangan wajib; spasi saja dianggap kosong.",
      "Semua alasan penahanan ditampilkan sekaligus dalam satu pesan, jadi petugas tidak perlu mencoba berulang kali.",
      "Karena status berubah menjadi Dirilis, serah terima tidak bisa terkirim dua kali walau tombol ditekan berulang.",
    ],
  },
  {
    id: "kejadian", judul: "5. Kejadian dan kerusakan (berkas klaim)", menu: "Kejadian & kerusakan", href: "/exceptions",
    ringkas: "Mencatat kerusakan, kekurangan koli, kargo basah, segel rusak, dan kejadian lain lengkap dengan bukti foto dan batas waktu penyelesaian, sehingga klaim ke asuransi atau maskapai punya dasar yang kuat.",
    langkah: [
      "Buka menu Kejadian & kerusakan, klik Catat kejadian.",
      "Pilih AWB dan, bila relevan, koli yang terkena. Pilih jenis kejadian: Rusak, Kurang, Basah, Segel rusak, atau Lainnya.",
      "Tulis penyebab, lampirkan minimal satu foto, dan isi batas waktu penyelesaian (SLA, jam). Standar 4 jam.",
      "Centang Tahan kargo bila serah terima harus diblokir sampai kejadian selesai.",
      "Klik Catat. Kejadian muncul dengan status Terbuka dan hitung mundur SLA.",
      "Setelah ditangani, klik Tutup, isi tindakan yang diambil, lalu Tutup kejadian. Ikon dokumen membuka berkas klaim yang bisa dicetak.",
    ],
    aturan: [
      "Foto bukti wajib. Kejadian tanpa foto ditolak.",
      "Kejadian yang melewati SLA dieskalasi otomatis: status berubah dari Terbuka menjadi Eskalasi dan notifikasi dikirim sekali. Pengecekan berjalan saat halaman ini dibuka.",
      "Kejadian yang menahan kargo memblokir serah terima AWB itu sampai statusnya Selesai.",
      "Kejadian yang sudah Selesai tidak bisa ditutup lagi, sehingga tindakan yang tercatat tidak tertimpa.",
      "Lencana pada menu Kejadian & kerusakan menunjukkan jumlah kejadian yang masih terbuka.",
    ],
  },
]

const LAIN: { nama: string; href: string; isi: string }[] = [
  { nama: "Dashboard", href: "/", isi: "Empat ringkasan (penerbangan berisiko, rata-rata lama simpan, berat dipulihkan dari selisih berat, kejadian terbuka) dan daftar AWB yang perlu perhatian: berisiko, terlewat, atau tertinggal. Klik AWB untuk menuju papan cut-off." },
  { nama: "Laporan", href: "/reports", isi: "Empat tab: Selisih berat, Lama simpan, Kejadian, dan Serah terima. Setiap tabel bisa dicari, diurutkan, dan diekspor ke CSV." },
  { nama: "Zona penyimpanan", href: "/zones", isi: "Ringkasan tiap zona (Gudang Umum, Cool Room, Cold Room, Strong Room, Area DG, Area Hewan, Staging ULD): jumlah koli, jumlah AWB, total berat, serta berapa koli yang melewati masa gratis atau ditahan. Klik kartu zona untuk melihat koli di dalamnya; klik lagi untuk menampilkan semua." },
  { nama: "Stok kargo", href: "/inventory", isi: "Koli yang saat ini berada di terminal, dikelompokkan per zona penyimpanan. Dibentuk dari hasil scan penerimaan; tidak ada penyesuaian stok manual." },
  { nama: "Master data", href: "/master-data", isi: "Daftar rujukan yang hanya dibaca: penerbangan, agen/forwarder, komoditas beserta dokumen wajibnya, dan zona." },
  { nama: "Integrasi CargoFlash", href: "/integrations", isi: "Log semua pesan ke dan dari CargoFlash, saklar simulasi online/offline, serta tombol Proses antrean dan Kirim ulang. Lihat bagian Integrasi di bawah." },
  { nama: "Pengguna & pengaturan", href: "/settings", isi: "Tiga tab: Pengguna (tambah, nonaktifkan, ubah peran), Hak akses (matriks peran), dan Parameter kargo (pembagi volumetrik, batas risiko, masa gratis, tarif simpan). Hanya Admin sistem yang dapat mengubah." },
  { nama: "Audit trail", href: "/audit", isi: "Catatan permanen siapa melakukan apa, kapan, dengan nilai sebelum dan sesudah. Termasuk scan koli, perubahan checklist, rilis, dan penutupan kejadian." },
  { nama: "Notifikasi", href: "/notifications", isi: "Pemberitahuan sistem seperti eskalasi kejadian atau pesan CargoFlash yang gagal. Ikon lonceng di atas menampilkan yang terbaru." },
  { nama: "Cakupan fitur", href: "/coverage", isi: "Pemetaan lima fitur ke halaman dan pesan CargoFlash yang dipakai, beserta statusnya." },
]

const MOBILE = [
  "Buka /mobile di ponsel. Pilih nama petugas (setara scan badge) atau gunakan Login lengkap.",
  "Tab Terima: daftar AWB yang menunggu atau baru sebagian diterima. Ketuk AWB, lalu pindai koli dengan alur yang sama seperti di web.",
  "Tab Cut-off: hitung mundur tiap penerbangan dan AWB yang berisiko.",
  "Tab Kejadian: daftar kejadian yang sedang berjalan. Untuk mencatat kejadian baru dengan foto, gunakan halaman Kejadian & kerusakan di web.",
  "Data tersimpan di browser yang sama dan tersinkron antar tab, jadi scan di ponsel langsung terlihat di halaman Penerimaan kargo yang terbuka di komputer.",
]

const ISTILAH: [string, string][] = [
  ["AWB / SMU", "Air waybill, dokumen angkut udara. Nomor Garuda berformat 126-XXXXXXXY: awalan 126, tujuh digit serial, dan satu digit periksa (serial mod 7)."],
  ["Koli (piece)", "Satu unit fisik dalam sebuah AWB. AWB 10 koli berarti 10 kali scan."],
  ["ULD", "Unit load device, kontainer atau palet tempat kargo dimuat ke pesawat."],
  ["Komoditas / SHC", "Jenis kargo dan kode penanganan khusus: GEN umum, DGR barang berbahaya, PER mudah rusak, AVI hewan hidup, VAL berharga, PIL farmasi, HUM jenazah."],
  ["Berat tertagih", "Berat yang menjadi dasar tarif: yang terbesar antara berat aktual dan volumetrik, dibulatkan ke atas per 0,5 kg."],
  ["Cut-off", "Batas akhir kargo harus siap di gudang untuk penerbangan tertentu, standar 3 jam sebelum berangkat."],
  ["Masa gratis dan biaya simpan", "Kargo boleh disimpan gratis selama masa gratis (standar 24 jam); setelahnya dikenakan biaya per kg per hari yang sudah dimulai."],
  ["Idempotency key", "Kunci unik pada setiap pesan ke CargoFlash. Pengiriman ulang dengan kunci yang sama diproses sekali saja."],
  ["SLA kejadian", "Batas waktu penyelesaian kejadian; bila lewat, kejadian dieskalasi otomatis."],
]

const MASALAH: [string, string][] = [
  ["Selesaikan penerimaan ditolak", "Periksa penghitung koli (harus penuh) dan checklist dokumen. Pesan galat menyebut persis apa yang kurang."],
  ["Nomor koli ditolak", "Pastikan formatnya NOMOR-AWB-P01 sampai jumlah koli, tanpa teks ganda. Kolom sudah terisi nomor berikutnya; jangan menempel di belakangnya."],
  ["Tombol Kirim ke CargoFlash tidak muncul di Selisih berat", "AWB belum berstatus Diterima, selisihnya sudah dikirim, atau tidak ada selisih positif. Lencana di baris itu menjelaskannya."],
  ["Serah terima ditahan", "Baca daftar alasan di pesan: koli kurang, kejadian yang menahan kargo belum selesai, atau dokumen belum lengkap. Selesaikan kejadian di Kejadian & kerusakan lalu coba lagi."],
  ["Menu atau tombol tidak tampil", "Peran Anda tidak punya hak untuk aksi itu. Lihat tabel hak akses di bawah, atau minta Admin sistem mengubah peran."],
  ["Pesan CargoFlash berstatus Mencoba ulang", "CargoFlash sedang offline. Setelah online lagi, buka Integrasi CargoFlash dan klik Proses antrean. Kunci pesan tetap sama sehingga tidak terkirim ganda."],
  ["Data berantakan setelah banyak percobaan", "Klik ikon Reset data demo (panah melingkar) di pojok kanan atas untuk mengembalikan data contoh."],
]

const Kartu = ({ s }: { s: Sec }) => (
  <section id={s.id} className="scroll-mt-20 rounded-lg border p-4">
    <h2 className="font-semibold">{s.judul}</h2>
    {s.menu && s.href && <p className="mt-0.5 text-xs text-muted-foreground">Menu: <Link href={s.href} className="text-primary underline-offset-2 hover:underline">{s.menu}</Link> <span className="font-mono">({s.href})</span></p>}
    <p className="mt-2 text-sm">{s.ringkas}</p>
    {s.langkah && <><h3 className="mt-3 text-sm font-medium">Langkah</h3><ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">{s.langkah.map((t) => <li key={t}>{t}</li>)}</ol></>}
    {s.aturan && <><h3 className="mt-3 text-sm font-medium">Aturan sistem</h3><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{s.aturan.map((t) => <li key={t}>{t}</li>)}</ul></>}
    {s.catatan && <><h3 className="mt-3 text-sm font-medium">Catatan</h3><ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{s.catatan.map((t) => <li key={t}>{t}</li>)}</ul></>}
  </section>
)

const Box = ({ t, d, tone = "" }: { t: string; d?: string; tone?: string }) => <div className={`rounded-md border p-2.5 text-sm ${tone}`}><p className="font-medium">{t}</p>{d && <p className="mt-0.5 text-xs text-muted-foreground">{d}</p>}</div>
const Down = () => <div aria-hidden className="py-1 text-center text-muted-foreground">↓</div>

function Flow() {
  return (
    <div className="space-y-0 text-center">
      <Box t="Kargo tiba di terminal" d="Pindai setiap koli terhadap AWB" tone="bg-muted/40" />
      <Down />
      <Box t="Penerimaan per koli" d="Dokumen wajib dicek, berat dan dimensi dicatat, foto bila perlu" />
      <Down />
      <div className="grid gap-2 sm:grid-cols-2">
        <div><Box t="Tidak memenuhi syarat → Tolak" d="Alasan wajib diisi. Status Ditolak, kargo dikembalikan ke pengirim" tone="border-red-300 bg-red-50" /></div>
        <div><Box t="Semua koli dan dokumen lengkap → Diterima" d="Pesan penerimaan dikirim ke CargoFlash" tone="border-green-300 bg-green-50" /></div>
      </div>
      <Down />
      <p className="text-xs text-muted-foreground">Setelah Diterima, tiga hal berjalan bersamaan</p>
      <div className="mt-1 grid gap-2 sm:grid-cols-3">
        <Box t="Selisih berat" d="Berat tertagih > deklarasi? Kirim selisihnya ke CargoFlash" />
        <Box t="Papan cut-off" d="Siap sebelum cut-off? Terlewat? Tertinggal pesawat?" />
        <Box t="Kejadian (kapan saja)" d="Rusak, kurang, basah. Bisa menahan kargo" tone="border-amber-300 bg-amber-50" />
      </div>
      <Down />
      <Box t="Penerbangan berangkat dan tiba → status Tiba" d="AWB berada di terminal tujuan, siap diserahkan" />
      <Down />
      <Box t="Serah terima" d="Nama penerima, nomor identitas, dokumen, tanda tangan" />
      <Down />
      <div className="grid gap-2 sm:grid-cols-2">
        <Box t="Ditahan bila" d="Koli kurang · ada kejadian yang menahan kargo · dokumen kurang. Semua alasan ditampilkan sekaligus" tone="border-red-300 bg-red-50" />
        <Box t="Lengkap → Dirilis" d="Biaya simpan dicatat dan pesan rilis dikirim ke CargoFlash" tone="border-green-300 bg-green-50" />
      </div>
    </div>
  )
}

const Judul = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="scroll-mt-20 pt-2 text-lg font-semibold">{children}</h2>

export default function GuidePage() {
  const toc = [["mulai", "Mulai"], ["alur", "Alur kerja"], ...FITUR.map((s) => [s.id, s.judul.replace(/^\d\.\s/, "")]), ["mobile", "Aplikasi mobile"], ["integrasi", "Integrasi CargoFlash"], ["halaman", "Halaman lain"], ["peran", "Peran dan hak akses"], ["istilah", "Istilah"], ["masalah", "Pemecahan masalah"]]
  return (
    <>
      <PageHeader title="Panduan pengguna" desc="Cara memakai WMS terminal kargo udara Garuda Logistics, dari penerimaan sampai serah terima, lengkap dengan aturan yang diterapkan sistem." />
      <div className="max-w-3xl space-y-5">
        <nav aria-label="Daftar isi" className="rounded-lg border bg-muted/30 p-4">
          <p className="mb-2 text-sm font-medium">Daftar isi</p>
          <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">{toc.map(([id, t]) => <li key={id}><a href={`#${id}`} className="text-primary underline-offset-2 hover:underline">{t}</a></li>)}</ul>
        </nav>

        <Judul id="mulai">Mulai</Judul>
        <section className="rounded-lg border p-4 text-sm">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>WMS ini adalah lapisan eksekusi di lapangan untuk kargo <b>bandara ke bandara</b>. CargoFlash tetap menjadi sistem utama untuk AWB, jadwal penerbangan, tarif, dan pendapatan; WMS mengirim hasil kerja fisik ke sana.</li>
            <li>Login demo: pilih akun di halaman login dan isi kata sandi <span className="font-mono">demo123</span>. Ganti peran lewat pilihan di bagian atas untuk melihat menu yang berbeda.</li>
            <li>Data contoh tersimpan di browser dan tidak memerlukan server. Klik ikon Reset data demo di pojok kanan atas untuk mengembalikannya ke kondisi awal.</li>
            <li>Setiap aksi yang mengubah data tercatat di Audit trail. Aksi yang tidak diizinkan oleh peran Anda ditolak dengan pesan yang menjelaskan alasannya.</li>
            <li>Waktu di prototipe ini memakai tanggal demo tetap dengan jam sesuai jam perangkat, sehingga status cut-off dapat berubah menurut jam saat Anda membuka halaman.</li>
          </ul>
        </section>

        <Judul id="alur">Alur kerja kargo</Judul>
        <section className="rounded-lg border p-4 text-sm">
          <Flow />
          <h3 className="mb-2 mt-5 font-medium">Arti setiap status AWB</h3>
          <ol className="list-decimal space-y-1.5 pl-5">
            <li><b>Menunggu</b>: AWB sudah ada dari CargoFlash, kargo belum datang.</li>
            <li><b>Diterima sebagian</b>: sebagian koli sudah dipindai.</li>
            <li><b>Diterima</b>: semua koli dan dokumen lengkap; dikirim ke CargoFlash. Kargo masuk hitungan cut-off dan selisih berat dapat dikirim.</li>
            <li><b>Ditolak</b>: cabang dari tahap 1 atau 2; kargo dikembalikan ke pengirim.</li>
            <li><b>Tiba</b>: kargo sudah sampai di bandara tujuan dan siap diserahkan.</li>
            <li><b>Dirilis</b>: diserahkan ke penerima dengan identitas, dokumen, dan tanda tangan; biaya simpan dicatat.</li>
          </ol>
          <p className="mt-3 text-muted-foreground">Kejadian & kerusakan dapat dibuat pada tahap mana pun. Bila bertanda Tahan kargo, serah terima AWB itu diblokir sampai kejadian selesai.</p>
        </section>

        <Judul id="fitur">Lima fitur utama</Judul>
        {FITUR.map((s) => <Kartu key={s.id} s={s} />)}

        <Judul id="mobile">Aplikasi mobile</Judul>
        <section className="rounded-lg border p-4"><p className="mb-1 text-xs text-muted-foreground">Halaman: <Link href="/mobile" className="text-primary underline-offset-2 hover:underline">Aplikasi mobile</Link> <span className="font-mono">(/mobile)</span></p><ul className="list-disc space-y-1 pl-5 text-sm">{MOBILE.map((t) => <li key={t}>{t}</li>)}</ul></section>

        <Judul id="integrasi">Integrasi CargoFlash</Judul>
        <section className="rounded-lg border p-4 text-sm">
          <p className="mb-1 text-xs text-muted-foreground">Menu: <Link href="/integrations" className="text-primary underline-offset-2 hover:underline">Integrasi CargoFlash</Link> <span className="font-mono">(/integrations)</span></p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Pesan yang dikirim: penerimaan selesai, selisih berat, rilis (dengan biaya simpan), dan kejadian. Pesan yang diterima: data AWB dari CargoFlash.</li>
            <li>Semua pengiriman masuk antrean dan tidak memblokir layar. Bila CargoFlash offline (saklar simulasi di halaman ini), pesan berstatus Mencoba ulang dan menunggu.</li>
            <li>Setelah CargoFlash online lagi, klik <b>Proses antrean</b>. Pengulangan memakai Idempotency key yang sama, sehingga efeknya hanya sekali dan tidak terkirim ganda. Pengulangan berjalan manual, bukan otomatis.</li>
            <li>Pesan keluar yang gagal dapat dikirim ulang dari tabel log. Pesan masuk tidak dapat dikirim ulang dari sini.</li>
            <li>Endpoint yang tampil (misalnya <span className="font-mono">POST /v1/awb/&#123;no&#125;/acceptance</span>) adalah asumsi sampai dokumentasi API CargoFlash diterima. Kontrak final akan menggantikannya tanpa mengubah alur layar.</li>
          </ul>
        </section>

        <Judul id="halaman">Halaman lain</Judul>
        <section className="divide-y rounded-lg border">
          {LAIN.map((h) => <div key={h.href} className="p-3 text-sm"><p className="font-medium"><Link href={h.href} className="text-primary underline-offset-2 hover:underline">{h.nama}</Link> <span className="font-mono text-xs font-normal text-muted-foreground">{h.href}</span></p><p className="mt-0.5">{h.isi}</p></div>)}
        </section>

        <Judul id="peran">Peran dan hak akses</Judul>
        <section className="rounded-lg border p-4">
          <p className="mb-3 text-sm">T = dapat melakukan aksi, B = hanya melihat, tanda hubung = tidak ada akses. Tabel ini sama dengan tab Hak akses di Pengaturan.</p>
          <div className="overflow-x-auto"><table className="w-full text-left text-xs">
            <thead><tr className="border-b"><th className="py-2 pr-3">Aksi</th>{ROLES.map((r) => <th key={r} className="px-2 py-2 text-center font-medium">{r}</th>)}</tr></thead>
            <tbody>{accessMatrix.map((m) => <tr key={m.aksi} className="border-b last:border-0"><td className="py-1.5 pr-3">{m.aksi}</td>{m.v.map((x, i) => <td key={i} className="px-2 text-center font-mono">{x}</td>)}</tr>)}</tbody>
          </table></div>
        </section>

        <Judul id="istilah">Istilah</Judul>
        <section className="divide-y rounded-lg border">{ISTILAH.map(([k, v]) => <div key={k} className="grid gap-1 p-3 text-sm sm:grid-cols-[11rem_1fr]"><dt className="font-medium">{k}</dt><dd>{v}</dd></div>)}</section>

        <Judul id="masalah">Pemecahan masalah</Judul>
        <section className="divide-y rounded-lg border">{MASALAH.map(([k, v]) => <div key={k} className="p-3 text-sm"><p className="font-medium">{k}</p><p className="mt-0.5 text-muted-foreground">{v}</p></div>)}</section>
      </div>
    </>
  )
}
