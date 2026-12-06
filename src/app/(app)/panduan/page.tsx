"use client"
import type { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"

/* ---------- elemen kecil ---------- */
const Sec = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card><CardHeader><CardTitle className="text-lg">{title}</CardTitle></CardHeader><CardContent className="space-y-3 text-sm leading-relaxed">{children}</CardContent></Card>
)
const Note = ({ children, tone = "blue" }: { children: ReactNode; tone?: "blue" | "amber" | "red" }) => (
  <div className={`rounded-md border-l-4 p-3 text-sm ${tone === "amber" ? "border-amber-500 bg-amber-50" : tone === "red" ? "border-red-500 bg-red-50" : "border-blue-500 bg-blue-50"}`}>{children}</div>
)
const Steps = ({ items }: { items: ReactNode[] }) => (
  <ol className="space-y-2">{items.map((x, i) => <li key={i} className="flex gap-3"><span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span><div>{x}</div></li>)}</ol>
)
const Flow = ({ items }: { items: string[] }) => (
  <div className="flex flex-wrap items-center gap-1.5">{items.map((x, i) => <span key={x} className="flex items-center gap-1.5"><StatusBadge status={x} />{i < items.length - 1 && <span className="text-muted-foreground">→</span>}</span>)}</div>
)
const Sub = ({ children }: { children: ReactNode }) => <h3 className="pt-2 text-sm font-semibold">{children}</h3>
const Ul = ({ items }: { items: ReactNode[] }) => <ul className="list-disc space-y-1 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>

type Row = [status: string, arti: string, kapan: string, lanjut: string]
function StatusTable({ rows, head = ["Status", "Artinya", "Muncul saat", "Langkah berikutnya"] }: { rows: Row[]; head?: string[] }) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader><TableRow>{head.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{rows.map((r, i) => (
          <TableRow key={`${r[0]}-${i}`} className="align-top">
            <TableCell className="whitespace-nowrap"><StatusBadge status={r[0]} /></TableCell>
            <TableCell className="min-w-56 whitespace-normal">{r[1]}</TableCell>
            <TableCell className="min-w-56 whitespace-normal text-muted-foreground">{r[2]}</TableCell>
            <TableCell className="min-w-56 whitespace-normal">{r[3]}</TableCell>
          </TableRow>))}
        </TableBody>
      </Table>
    </div>
  )
}

/* ---------- tab 1: mulai ---------- */
function Mulai() {
  return (
    <div className="space-y-4">
      <Sec title="Gambaran besar">
        <p>Gudang ini bekerja seperti toko dengan ruang penyimpanan di belakang: barang datang dari pemasok, disimpan di rak, lalu dikirim ke pelanggan. Aplikasi ini mencatat setiap langkah supaya jumlah stok di sistem selalu sama dengan isi rak yang sebenarnya.</p>
        <Flow items={["Draft", "Menunggu", "Diterima penuh", "Selesai"]} />
        <p className="text-muted-foreground">Contoh di atas adalah status dokumen barang masuk (ASN). Panduan ini menjelaskan <b>barang masuk</b> dan <b>manajemen stok</b> secara berurutan.</p>
      </Sec>

      <Sec title="Istilah yang sering muncul">
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow><TableHead>Istilah</TableHead><TableHead>Artinya</TableHead></TableRow></TableHeader><TableBody>
          {([
            ["ASN", "Advance Shipping Notice: pemberitahuan bahwa pemasok akan mengirim barang. Hanya rencana, barangnya belum datang."],
            ["PO", "Purchase Order: pesanan pembelian ke pemasok, dibuat di ERP. PO dari ERP otomatis menjadi ASN di sini."],
            ["ERP", "Aplikasi kantor untuk pembelian, penjualan, dan keuangan. Terpisah dari WMS, dan keduanya saling bertukar data."],
            ["SKU", "Kode unik satu jenis barang, misalnya TLK-RTR-001 untuk Router Wi-Fi 6."],
            ["Lot", "Nomor batch produksi. Dipakai untuk barang yang perlu ditelusuri atau punya tanggal kedaluwarsa."],
            ["Serial", "Nomor seri unik tiap unit. Satu nomor seri tidak boleh ada dua kali di gudang."],
            ["GRN", "Goods Receipt Note: bukti resmi bahwa barang sudah diterima. Menjadi dasar penambahan stok."],
            ["LPN", "License Plate Number: nomor unik 18 digit pada label barcode satu pallet atau kotak. Scan satu LPN sama dengan memindahkan seluruh isinya."],
            ["Putaway", "Memindahkan barang dari area penerimaan ke rak penyimpanan."],
            ["Pick face", "Rak tempat barang diambil untuk order. Perlu selalu terisi."],
            ["QC", "Quality Control: pemeriksaan kondisi barang saat diterima (Lulus, Karantina, atau Ditolak)."],
            ["Toleransi", "Batas kelebihan jumlah yang masih boleh diterima tanpa persetujuan. Bawaan 0%, jadi kelebihan sekecil apa pun perlu persetujuan."],
            ["FEFO / FIFO / LIFO", "Aturan barang mana yang diambil lebih dulu: yang paling cepat kedaluwarsa, yang paling lama masuk, atau yang paling baru masuk."],
          ] as const).map(([a, b]) => <TableRow key={a} className="align-top"><TableCell className="whitespace-nowrap font-medium">{a}</TableCell><TableCell className="whitespace-normal">{b}</TableCell></TableRow>)}
        </TableBody></Table></div>
      </Sec>

      <Sec title="Siapa mengerjakan apa">
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow><TableHead>Peran</TableHead><TableHead>Tugas utama di alur ini</TableHead><TableHead>Tempat bekerja</TableHead></TableRow></TableHeader><TableBody>
          {([
            ["Admin gudang", "Membuat ASN, konfirmasi, check-in, terima barang, master data. Mengajukan (tidak menyetujui) penyesuaian dan pembatalan.", "Web"],
            ["Operator", "Putaway, pindah stok, hitung stok.", "Aplikasi mobile"],
            ["Supervisor", "Menyetujui penerimaan di luar toleransi, hold stok, penyesuaian sampai ambang, selisih hitung. Menugaskan task.", "Web"],
            ["Manajer", "Semua persetujuan, termasuk penyesuaian di atas ambang.", "Web"],
            ["Admin sistem / IT", "Pengaturan, pengguna, integrasi ERP, impor data.", "Web"],
            ["Auditor", "Hanya melihat, termasuk audit trail.", "Web"],
          ] as const).map(([a, b, c]) => <TableRow key={a} className="align-top"><TableCell className="whitespace-nowrap font-medium">{a}</TableCell><TableCell className="whitespace-normal">{b}</TableCell><TableCell>{c}</TableCell></TableRow>)}
        </TableBody></Table></div>
        <Note>Mengganti peran lewat dropdown <b>Lihat sebagai peran</b> di header juga mengganti akun demo (misalnya Supervisor menjadi Rudi Hartono). Itu penting karena pembuat pengajuan tidak boleh menyetujui pengajuannya sendiri.</Note>
      </Sec>

      <Sec title="Dua tempat bekerja">
        <Ul items={[
          <><b>Web</b> (menu di kiri): untuk urusan dokumen, persetujuan, dan pemantauan.</>,
          <><b>Aplikasi mobile</b> (<code>/mobile</code>): untuk pekerjaan di lantai gudang, seperti putaway dan hitung stok. Masuk dengan <b>Masuk cepat</b>, lalu buka <b>Tugas saya</b>. Scan disimulasikan dengan mengetik, atau tombol <b>Isi contoh</b>.</>,
        ]} />
      </Sec>
    </div>
  )
}

/* ---------- tab 2: barang masuk ---------- */
function Inbound() {
  return (
    <div className="space-y-4">
      <Sec title="Alur lengkap barang masuk">
        <Flow items={["Draft", "Menunggu", "Diterima sebagian", "Diterima penuh", "Selesai"]} />
        <p className="text-muted-foreground">Status ASN yang tampil adalah salah satu dari ini. Langkah &quot;Diterima sebagian&quot; hanya muncul kalau barang datang bertahap. Kalau semuanya datang sekaligus, status langsung dari Menunggu ke Diterima penuh.</p>
        <Note>ASN dari ERP langsung berstatus <b>Menunggu</b>. ASN manual mulai dari <b>Draft</b> dan perlu konfirmasi dulu.</Note>
      </Sec>

      <Sec title="Langkah 1. Buat ASN">
        <p><b>Menu:</b> Dokumen masuk (ASN/PO), lalu tombol <b>ASN manual</b>. <b>Siapa:</b> Admin gudang atau Supervisor.</p>
        <Ul items={[
          <><b>Supplier</b>: pilih dari master partner.</>,
          <><b>Referensi PO</b> (opsional): nomor PO dari ERP.</>,
          <><b>Tanggal tiba</b>: perkiraan kedatangan.</>,
          <><b>Barang</b>: SKU dan jumlah yang dijanjikan pemasok.</>,
        ]} />
        <p>Hasil: dokumen berstatus <StatusBadge status="Draft" />. Stok <b>belum</b> berubah.</p>
        <p>Untuk ASN dari ERP, dokumen muncul otomatis dengan sumber <b>ERP</b>. Tombol <b>Simulasi kiriman ERP</b> dipakai untuk mensimulasikannya.</p>
      </Sec>

      <Sec title="Langkah 2. Konfirmasi dokumen">
        <p>Buka ASN dengan mengklik barisnya, lalu klik <b>Konfirmasi dokumen</b>. Artinya: &quot;rencana ini benar dan siap diterima&quot;.</p>
        <p>Hasil: <StatusBadge status="Draft" /> menjadi <StatusBadge status="Menunggu" />. Tombol <b>Terima barang</b> hanya muncul setelah langkah ini.</p>
        <p>Dari Draft atau Menunggu, dokumen masih bisa <b>Dibatalkan</b>. Setelah ada barang diterima, ia tidak bisa dibatalkan lagi.</p>
      </Sec>

      <Sec title="Langkah 3. Check-in kendaraan">
        <p>Di bagian <b>Check-in kendaraan</b>, isi <b>plat nomor</b> dan <b>nama supir</b>, lalu klik <b>Check-in</b>. Setelah truk selesai dibongkar, klik tombol selesai bongkar.</p>
        <p>Fungsinya mencatat waktu tiba dan waktu tunggu bongkar. Langkah ini tidak mengubah stok maupun status dokumen. Tombol Check-in dinonaktifkan selama dokumen masih Draft.</p>
      </Sec>

      <Sec title="Langkah 4. Terima barang (posting GRN)">
        <p><b>Ini langkah yang menambah stok.</b> Klik <b>Terima barang</b> pada ASN, lalu isi dialog untuk tiap barang:</p>
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow><TableHead>Isian</TableHead><TableHead>Aturan</TableHead></TableRow></TableHeader><TableBody>
          {([
            ["Qty diterima", "Jumlah yang benar-benar datang. Boleh berbeda dari ASN."],
            ["Lot", "Wajib untuk SKU yang diatur memakai lot."],
            ["Tanggal produksi dan kedaluwarsa", "Kedaluwarsa wajib untuk SKU yang diatur memakai expiry. Kalau sisa umur simpan di bawah batas minimum SKU, muncul peringatan."],
            ["Serial awal", "Wajib untuk SKU yang diatur memakai serial. Ketik nomor pertama, sistem mengisi nomor berurutan sebanyak qty. Nomor yang sudah ada di stok ditolak."],
            ["Hasil QC", "Lulus, Karantina, atau Ditolak. Menentukan ke mana barang disimpan (lihat di bawah)."],
            ["Selisih", "Isi jenis (Kurang, Lebih, Rusak, Salah barang), jumlah, dan alasan. Alasan wajib."],
          ] as const).map(([a, b]) => <TableRow key={a} className="align-top"><TableCell className="whitespace-nowrap font-medium">{a}</TableCell><TableCell className="whitespace-normal">{b}</TableCell></TableRow>)}
        </TableBody></Table></div>
        <Sub>Ke mana barang pergi setelah GRN</Sub>
        <StatusTable head={["Hasil QC", "Lokasi", "Status stok", "Task putaway?"]} rows={[
          ["Lulus", "Area penerimaan R-DOCK-01", "Dalam proses", "Ya, dibuat otomatis, satu per LPN"],
          ["Karantina", "Area karantina QC-01", "Karantina", "Tidak. Barang ditahan sampai diputuskan"],
          ["Ditolak", "Area rusak DMG-01", "Rusak", "Tidak. Tidak bisa dialokasikan"],
        ]} />
        <Sub>Hasil setelah GRN diposting</Sub>
        <Ul items={[
          <>Terbit <b>GRN</b> berstatus <StatusBadge status="Diposting" tone="green" /> dan <b>LPN</b> berbarcode untuk tiap baris. Keduanya bisa dicetak.</>,
          <>Stok <b>bertambah</b> sebesar qty yang diterima. Kartu stok mencatat transaksi <b>Terima</b> dengan perubahan positif.</>,
          <>Status ASN menjadi <StatusBadge status="Diterima penuh" /> kalau semua baris sudah terpenuhi, atau <StatusBadge status="Diterima sebagian" /> kalau belum.</>,
          <>Kalau ada selisih, Supervisor menerima notifikasi.</>,
        ]} />
        <Note tone="amber"><b>Blind receiving</b> (menerima SKU yang tidak ada di ASN) hanya boleh dengan izin Supervisor atau Manajer.</Note>
      </Sec>

      <Sec title="Langkah 4b. Kalau jumlah melebihi toleransi">
        <p>Toleransi bawaan adalah 0%, bisa diubah per SKU atau global di Pengaturan. Kalau jumlah yang diterima melebihi ASN lebih dari toleransi dan penerimanya bukan Supervisor atau Manajer, GRN <b>tidak langsung masuk</b>:</p>
        <StatusTable head={["Status GRN", "Artinya", "Stok", "Tindakan"]} rows={[
          ["Menunggu persetujuan", "Penerimaan di luar toleransi, menunggu keputusan", "Belum masuk", "Supervisor atau Manajer menyetujui atau menolak di detail ASN"],
          ["Diposting", "Sudah resmi diterima", "Sudah masuk", "Lanjut ke putaway"],
          ["Ditolak", "Penerimaan tidak disetujui", "Tidak masuk", "Terima ulang sesuai jumlah yang benar"],
          ["Dibatalkan", "Penerimaan dibatalkan lewat transaksi pembalik", "Dikurangi kembali", "Terima ulang bila perlu"],
        ]} />
        <Note>Menyetujui memposting GRN dan menambah stok. Menolak membiarkan stok tidak berubah.</Note>
      </Sec>

      <Sec title="Langkah 5. Putaway (simpan ke rak)">
        <p><b>Tempat:</b> aplikasi mobile. <b>Siapa:</b> Operator, atau Admin gudang dan Supervisor.</p>
        <Steps items={[
          <>Buka <code>/mobile</code>, pilih <b>Masuk cepat</b>, lalu buka <b>Tugas saya</b>.</>,
          <>Ketuk task <b>Putaway</b>. Task yang belum ada petugasnya diambil otomatis saat dibuka. Statusnya menjadi <StatusBadge status="Berjalan" />.</>,
          <>Lihat <b>Saran sistem</b> untuk lokasi tujuan, lalu ketik atau scan kode lokasinya (hanya kodenya, misalnya <code>A-01-01-01</code>, tanpa teks tambahan). Tombol <b>Isi contoh</b> mengisinya otomatis.</>,
          <>Kalau Anda memilih lokasi lain dari saran, sistem meminta <b>alasan override</b>. Isi singkat, lalu konfirmasi. Alasannya masuk ke audit trail.</>,
          <>Selesai: barang pindah ke rak dan berstatus <StatusBadge status="Tersedia" />.</>,
        ]} />
        <Sub>Bagaimana sistem memilih lokasi saran</Sub>
        <p>Berurutan, aturan pertama yang cocok dipakai:</p>
        <Steps items={[
          <><b>Pick face di bawah minimum</b>: rak ambil yang sudah berisi SKU sama tetapi stok tersedianya di bawah batas minimum.</>,
          <><b>SKU dan lot sama</b>: lokasi yang sudah berisi barang yang sama dan masih muat.</>,
          <><b>Zona terdekat</b>: lokasi simpan di zona yang diizinkan, kapasitas cukup, paling dekat dengan area terima.</>,
        ]} />
        <p>Kalau tidak ada yang cocok, saran kosong dan petugas memilih lokasi sendiri.</p>
        <Note tone="amber">Sistem menolak lokasi yang <b>penuh</b> (melebihi kapasitas unit), <b>terkunci</b>, atau zona tidak diizinkan untuk SKU itu. Untuk mengatasinya: pilih lokasi lain dengan alasan, perbesar kapasitas lokasi di Master data, atau pindahkan stok lain dari rak itu.</Note>
        <p><b>Putaway tidak menambah jumlah stok.</b> Jumlah sudah bertambah di langkah 4. Putaway mengubah barang menjadi <b>Tersedia</b>, sehingga bisa dialokasikan ke order.</p>
      </Sec>

      <Sec title="Langkah 6. Dokumen selesai">
        <p>Setelah semua task putaway milik ASN selesai dan semua barang sudah diterima, status ASN otomatis menjadi <StatusBadge status="Selesai" />. Sistem juga mengirim pesan <b>receipt.confirmed</b> ke ERP (lihat menu Log integrasi).</p>
        <Note tone="amber">Barang berhasil QC Karantina atau Ditolak tidak memiliki task putaway, jadi ASN bisa berhenti di <b>Diterima penuh</b>.</Note>
      </Sec>

      <Sec title="Kasus khusus">
        <Sub>Barang datang kurang dan tidak akan datang lagi</Sub>
        <p>Pada ASN berstatus <StatusBadge status="Diterima sebagian" />, Supervisor atau Manajer klik <b>Tutup dengan selisih</b> dan mengisi alasan. Status menjadi <StatusBadge status="Ditutup" />.</p>
        <Sub>Salah terima, sebelum putaway</Sub>
        <p>Supervisor atau Manajer bisa <b>Batalkan penerimaan</b> pada GRN berstatus Diposting. Sistem membuat transaksi pembalik (stok dikurangi kembali, task putaway dibatalkan), dan ASN kembali ke Diterima sebagian atau Menunggu. Setelah barang diputaway, pembatalan tidak lagi bisa. Pakai <b>Penyesuaian</b> atau <b>Retur</b>.</p>
        <Sub>Batalkan ASN</Sub>
        <p>Hanya untuk dokumen Draft atau Menunggu.</p>
        <Sub>Laporan selisih</Sub>
        <p>Tombol <b>Laporan selisih</b> di detail ASN mencetak perbedaan antara yang dijanjikan dan yang diterima.</p>
      </Sec>

      <Sec title="Daftar status barang masuk">
        <Sub>Status ASN (dokumen)</Sub>
        <StatusTable rows={[
          ["Draft", "Dokumen manual yang baru dibuat", "Setelah ASN manual disimpan", "Klik Konfirmasi dokumen, atau Batalkan"],
          ["Menunggu", "Dokumen sah, barang belum diterima", "Setelah konfirmasi, atau ASN dari ERP", "Check-in kendaraan lalu Terima barang, atau Batalkan"],
          ["Diterima sebagian", "Baru sebagian barang diterima", "Qty diterima kurang dari qty ASN", "Terima sisanya, atau Tutup dengan selisih"],
          ["Diterima penuh", "Semua barang sudah diterima, tinggal putaway", "Qty diterima memenuhi semua baris", "Kerjakan task putaway di mobile"],
          ["Selesai", "Putaway semuanya selesai", "Task putaway terakhir dikonfirmasi", "Tidak ada. Pesan receipt.confirmed terkirim ke ERP"],
          ["Ditutup", "Ditutup meski ada selisih, atas persetujuan", "Tutup dengan selisih oleh Supervisor atau Manajer", "Tidak ada"],
          ["Dibatalkan", "Dokumen dibatalkan sebelum diterima", "Batalkan pada Draft atau Menunggu", "Tidak ada"],
        ]} />
        <Sub>Status task putaway (Papan tugas)</Sub>
        <StatusTable rows={[
          ["Menunggu", "Task baru, belum ada petugas", "Setelah GRN diposting dengan QC Lulus", "Supervisor menugaskan, atau petugas mengambil di mobile"],
          ["Ditugaskan", "Sudah ada petugas, belum dimulai", "Setelah ditugaskan atau diambil", "Petugas membuka task di mobile"],
          ["Berjalan", "Sedang dikerjakan", "Petugas memulai", "Scan lokasi dan konfirmasi"],
          ["Selesai", "Barang sudah tersimpan di rak", "Putaway dikonfirmasi", "Tidak ada"],
          ["Dibatalkan", "Task tidak dipakai lagi", "Penerimaan dibatalkan", "Tidak ada"],
        ]} />
      </Sec>
    </div>
  )
}

/* ---------- tab 3: stok ---------- */
function Stok() {
  return (
    <div className="space-y-4">
      <Sec title="Cara membaca stok">
        <p>Menu <b>Stok &amp; kartu stok</b> menampilkan setiap baris stok dengan SKU, lokasi, lot, expiry, jumlah, dan <b>status</b>. Ada tiga tampilan: <b>Saldo stok</b>, <b>Kartu stok</b> (riwayat setiap pergerakan dengan saldo berjalan), dan <b>Telusur serial</b> (riwayat satu nomor seri).</p>
        <p>Hanya stok berstatus <StatusBadge status="Tersedia" /> yang bisa dialokasikan ke order. Status lain berarti barangnya ada secara fisik tetapi belum boleh dipakai.</p>
      </Sec>

      <Sec title="Status stok">
        <StatusTable head={["Status", "Artinya", "Bisa dialokasikan?", "Bagaimana muncul dan keluar"]} rows={[
          ["Dalam proses", "Barang baru diterima, masih di area penerimaan menunggu putaway", "Tidak", "Muncul setelah GRN dengan QC Lulus. Menjadi Tersedia setelah putaway"],
          ["Tersedia", "Siap dipakai untuk order", "Ya", "Muncul setelah putaway, atau setelah hold dilepas. Satu-satunya status yang bisa dialokasikan"],
          ["Dialokasikan", "Sudah dipesan untuk satu order tertentu", "Tidak, sudah terkunci", "Muncul saat order dialokasikan. Kembali Tersedia bila alokasi dilepas. Berkurang saat order dikirim"],
          ["Karantina", "Ditahan sampai pemeriksaan QC selesai", "Tidak", "Muncul dari hasil QC Karantina. Bila diubah ke Tersedia, sistem membuat task putaway baru"],
          ["Ditahan", "Hold manual, misalnya menunggu pemeriksaan atau hitung ulang", "Tidak", "Diatur Supervisor atau Manajer dengan alasan. Juga otomatis setelah exception short pick"],
          ["Rusak", "Barang rusak", "Tidak", "Muncul dari hasil QC Ditolak atau perubahan status manual"],
          ["Kedaluwarsa", "Sudah lewat tanggal kedaluwarsa", "Tidak", "Diubah otomatis oleh job kedaluwarsa."],
        ]} />
        <Note>Status berubah selalu lewat transaksi yang tercatat di kartu stok dan audit trail, lengkap dengan alasan. Tidak ada angka yang diubah diam-diam.</Note>
      </Sec>

      <Sec title="Lokasi khusus">
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow><TableHead>Kode</TableHead><TableHead>Tipe</TableHead><TableHead>Fungsi</TableHead></TableRow></TableHeader><TableBody>
          {([
            ["R-DOCK-01", "Penerimaan", "Barang baru diterima, menunggu putaway"],
            ["QC-01", "Karantina", "Barang yang perlu pemeriksaan QC"],
            ["DMG-01", "Rusak", "Barang rusak atau ditolak"],
            ["RT-01", "Retur", "Barang retur dari pelanggan"],
            ["PACK-01", "Staging", "Barang yang sudah di-pick, menunggu packing"],
            ["S-STG-01", "Pengiriman", "Barang siap muat ke truk"],
            ["A-..., B-...", "Pick face dan Simpan", "Rak penyimpanan. Pick face untuk pengambilan order, Simpan untuk cadangan"],
          ] as const).map(([a, b, c]) => <TableRow key={a} className="align-top"><TableCell className="whitespace-nowrap font-mono text-xs">{a}</TableCell><TableCell>{b}</TableCell><TableCell className="whitespace-normal">{c}</TableCell></TableRow>)}
        </TableBody></Table></div>
        <p>Setiap lokasi punya <b>kapasitas unit</b>. Putaway atau pindah yang melebihinya ditolak. Lokasi yang <b>terkunci</b> (misalnya sedang dihitung) tidak bisa dipakai untuk transaksi lain.</p>
      </Sec>

      <Sec title="Jenis transaksi di kartu stok">
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow><TableHead>Jenis</TableHead><TableHead>Artinya</TableHead><TableHead>Mengubah jumlah?</TableHead></TableRow></TableHeader><TableBody>
          {([
            ["Terima", "Barang masuk dari GRN", "Ya, bertambah"],
            ["Putaway", "Dipindah dari area penerimaan ke rak", "Tidak"],
            ["Pindah", "Dipindah antar lokasi", "Tidak"],
            ["Replenishment", "Mengisi ulang pick face dari stok cadangan", "Tidak"],
            ["Ubah status", "Hold, lepas hold, karantina, kedaluwarsa, dan sejenisnya", "Tidak"],
            ["Alokasi dan Pelepasan alokasi", "Barang dipesan untuk order, atau dilepas lagi", "Tidak"],
            ["Ambil (picking), Staging", "Barang diambil untuk order dan dipindah ke area packing", "Tidak"],
            ["Kirim", "Barang dikirim ke pelanggan", "Ya, berkurang"],
            ["Penyesuaian", "Koreksi jumlah setelah disetujui", "Ya"],
            ["Pembalik terima", "Pembatalan penerimaan", "Ya, berkurang"],
            ["Retur", "Barang retur masuk", "Ya, bertambah"],
          ] as const).map(([a, b, c]) => <TableRow key={a} className="align-top"><TableCell className="whitespace-nowrap font-medium">{a}</TableCell><TableCell className="whitespace-normal">{b}</TableCell><TableCell className="whitespace-nowrap">{c}</TableCell></TableRow>)}
        </TableBody></Table></div>
        <Note>Stok fisik berkurang <b>saat order dikirim</b>, bukan saat di-pick. Selama belum dikirim, barang hanya berpindah ke area packing.</Note>
      </Sec>

      <Sec title="Memindahkan stok">
        <p><b>Menu:</b> Stok &amp; kartu stok, lalu tombol <b>Pindah</b> pada baris stok. Pilih jumlah dan lokasi tujuan. Hanya stok berstatus <StatusBadge status="Tersedia" /> yang boleh dipindah. Pindah ditolak bila lokasi asal terkunci, jumlah melebihi stok, atau lokasi tujuan penuh atau tidak sesuai.</p>
      </Sec>

      <Sec title="Hold, lepas hold, dan ubah status">
        <p>Dilakukan <b>Supervisor atau Manajer</b> dengan <b>alasan wajib</b>. Admin gudang hanya bisa mengajukan lewat Supervisor. Stok berstatus Dialokasikan tidak bisa diubah, jadi batalkan alokasi order lebih dulu.</p>
        <Ul items={[
          <><StatusBadge status="Tersedia" /> menjadi <StatusBadge status="Ditahan" />: barang dicegah dipakai.</>,
          <><StatusBadge status="Ditahan" /> menjadi <StatusBadge status="Tersedia" />: hold dilepas.</>,
          <><StatusBadge status="Karantina" /> menjadi <StatusBadge status="Tersedia" />: lolos QC. Sistem otomatis membuat task putaway dari QC-01 ke rak, dan status sementara <StatusBadge status="Dalam proses" />.</>,
        ]} />
      </Sec>

      <Sec title="Job kedaluwarsa">
        <p>Tombol <b>Jalankan job kedaluwarsa</b> mensimulasikan job tengah malam. Semua stok Tersedia, Karantina, atau Ditahan yang tanggal kedaluwarsanya sudah lewat berubah menjadi <StatusBadge status="Kedaluwarsa" />, tercatat di kartu stok. Barang kedaluwarsa tidak akan dialokasikan.</p>
      </Sec>

      <Sec title="Replenishment (isi ulang pick face)">
        <p>Kalau stok di rak ambil menipis di bawah minimum, buat tugas replenishment. Sistem membuat task <b>Replenishment</b> berprioritas tinggi untuk memindahkan stok cadangan dari rak simpan ke pick face. Petugas menyelesaikannya, dan kartu stok mencatat Replenishment. Satu SKU hanya boleh punya satu task replenishment yang masih terbuka.</p>
      </Sec>

      <Sec title="Penyesuaian stok">
        <p>Dipakai untuk mengoreksi jumlah bila fisik berbeda dari sistem, misalnya barang rusak ditemukan. <b>Menu:</b> Penyesuaian &amp; persetujuan, lalu <b>Ajukan penyesuaian</b>. Pilih baris stok, isi jumlah hasil baru, dan alasan.</p>
        <StatusTable head={["Level", "Syarat", "Siapa yang boleh menyetujui", "Catatan"]} rows={[
          ["Level Supervisor", "Selisih 10 unit atau kurang, atau 1% atau kurang dari stok lokasi (level Supervisor)", "Supervisor atau Manajer", "Ambang bisa diubah di Pengaturan"],
          ["Level Manajer", "Selisih di atas ambang", "Hanya Manajer", "Supervisor tidak bisa menyetujui"],
        ]} />
        <StatusTable rows={[
          ["Menunggu persetujuan", "Pengajuan belum diputuskan", "Setelah pengajuan dibuat", "Supervisor atau Manajer menyetujui atau menolak"],
          ["Disetujui", "Jumlah stok sudah dikoreksi", "Setelah disetujui", "Tercatat di kartu stok dan audit. Pesan stock.adjusted terkirim ke ERP"],
          ["Ditolak", "Pengajuan tidak dipakai", "Setelah ditolak", "Stok tidak berubah"],
        ]} />
        <Note tone="amber"><b>Pemisahan tugas:</b> yang mengajukan tidak boleh menyetujui pengajuannya sendiri. Kalau tombol Setujui nonaktif, cek kolom <b>Perlu</b> dan siapa pengajunya.</Note>
      </Sec>

      <Sec title="Cycle count dan opname (hitung stok)">
        <p>Menghitung ulang stok fisik di rak dan mencocokkannya dengan sistem. Hitungannya <b>buta</b>: petugas tidak melihat angka sistem.</p>
        <Steps items={[
          <><b>Buat tugas hitung</b> (web): pilih lingkup (lokasi, SKU, zona, atau acak), jadwal, dan petugas (opsional). Sistem membuat task tipe Hitung.</>,
          <><b>Mulai hitung</b> (mobile): lokasi terkunci dari transaksi lain.</>,
          <><b>Isi jumlah dan kirim hasil</b> (mobile).</>,
          <><b>Setujui selisih</b> (web): Supervisor atau Manajer, bukan petugas yang menghitung. Stok dikoreksi otomatis lewat penyesuaian yang langsung disetujui.</>,
        ]} />
        <StatusTable rows={[
          ["Menunggu", "Tugas hitung dibuat, belum dimulai", "Setelah tugas dibuat", "Petugas memulai di mobile"],
          ["Berjalan", "Sedang dihitung, lokasi terkunci", "Setelah mulai hitung", "Petugas mengirim hasil"],
          ["Menunggu hitung ulang", "Selisih di atas ambang hitung ulang (lebih dari 5 unit atau 2%)", "Setelah hasil pertama dikirim", "Petugas lain menghitung ulang di mobile. Petugas pertama tidak boleh mengulang"],
          ["Menunggu persetujuan", "Ada selisih yang perlu diputuskan", "Setelah hasil dikirim", "Supervisor atau Manajer klik Setujui selisih"],
          ["Selesai", "Cocok, atau selisih sudah disetujui", "Setelah semua cocok, atau setelah disetujui", "Tidak ada. Lokasi dibuka kembali"],
        ]} />
      </Sec>

      <Sec title="Retur dari pelanggan">
        <StatusTable rows={[
          ["Menunggu", "RMA dibuat dari order yang sudah dikirim, barang belum diterima", "Setelah RMA dibuat", "Terima barang retur dan isi kondisinya"],
          ["Karantina", "Barang retur sudah diterima di RT-01 dan menunggu pemeriksaan", "Setelah penerimaan retur. Stok bertambah dengan status Karantina", "Putuskan: Kembali ke stok, Rusak, atau Kembalikan ke supplier"],
          ["Selesai", "Keputusan sudah dijalankan", "Setelah keputusan dicatat", "Kembali ke stok: dibuat task putaway dari RT-01. Rusak: dipindah ke DMG-01. Kembalikan ke supplier: stok dikurangi"],
        ]} />
        <p className="text-muted-foreground">Barang retur selalu masuk karantina dulu sampai diperiksa.</p>
      </Sec>
    </div>
  )
}


/* ---------- tab: barang keluar ---------- */
function Outbound() {
  return (
    <div className="space-y-4">
      <Sec title="Alur lengkap barang keluar">
        <Flow items={["Baru", "Dialokasikan", "Dirilis", "Sedang picking", "Sedang packing", "Siap kirim", "Dikirim", "Selesai"]} />
        <p className="text-muted-foreground">Itu jalur normal sebuah order. Tiga status lain bisa muncul di tengah jalan: <StatusBadge status="Backorder" /> (stok kurang), <StatusBadge status="Ditahan" /> (ditahan sementara), dan <StatusBadge status="Dibatalkan" />.</p>
        <Flow items={["Buat order", "Alokasi", "Rilis picking", "Picking", "Packing", "Muat dan kirim", "Konfirmasi ERP"]} />
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow><TableHead>Tahap</TableHead><TableHead>Dikerjakan di</TableHead><TableHead>Oleh</TableHead></TableRow></TableHeader><TableBody>
          {([
            ["Buat order, alokasi, rilis picking, tahan, batalkan", "Web, menu Order keluar", "Admin gudang atau Supervisor"],
            ["Picking, packing, muat, kirim", "Aplikasi mobile (/mobile)", "Operator, atau Admin gudang dan Supervisor"],
            ["Setujui pembatalan, tutup exception, izinkan ganti lot", "Web dan mobile", "Supervisor atau Manajer"],
            ["Konfirmasi ERP", "Otomatis oleh sistem", "-"],
          ] as const).map(([a, b, c]) => <TableRow key={a} className="align-top"><TableCell className="whitespace-normal font-medium">{a}</TableCell><TableCell className="whitespace-normal">{b}</TableCell><TableCell className="whitespace-normal">{c}</TableCell></TableRow>)}
        </TableBody></Table></div>
      </Sec>

      <Sec title="Hak akses per peran">
        <p>Menu <b>Order keluar</b> hanya tampil untuk peran yang punya akses ke order. Tabel ini menunjukkan apa yang bisa dilakukan tiap peran.</p>
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow>
          {["Aksi", "Operator", "Admin gudang", "Supervisor", "Manajer", "Admin sistem", "Auditor"].map((h) => <TableHead key={h}>{h}</TableHead>)}
        </TableRow></TableHeader><TableBody>
          {([
            ["Lihat menu Order keluar dan dokumen", "Tidak ada menu", "Ya", "Ya", "Ya", "Tidak ada menu", "Ya"],
            ["Buat order, alokasi, rilis picking, tahan dan lepas tahan", "-", "Ya", "Ya", "Hanya lihat", "-", "Hanya lihat"],
            ["Batalkan order", "-", "Mengajukan", "Menyetujui", "Menyetujui", "-", "Hanya lihat"],
            ["Picking dan packing (mobile)", "Ya", "Ya", "Ya", "Hanya lihat", "-", "Hanya lihat"],
            ["Ganti lot saat picking, tutup exception short pick", "-", "-", "Ya", "Ya", "-", "-"],
          ] as const).map((r) => <TableRow key={r[0]} className="align-top"><TableCell className="min-w-56 whitespace-normal font-medium">{r[0]}</TableCell>{r.slice(1).map((c, i) => <TableCell key={i} className="whitespace-normal">{c}</TableCell>)}</TableRow>)}
        </TableBody></Table></div>
        <Note>Aturan <b>pemisahan tugas</b>: orang yang mengajukan pembatalan tidak boleh menyetujuinya sendiri. Pengajuan pembatalan oleh Admin gudang harus diputuskan Supervisor atau Manajer.</Note>
        <Note tone="amber">Login ke mobile lewat <b>Masuk cepat</b> hanya menampilkan Operator, Admin gudang, dan Supervisor, yaitu peran yang mengerjakan pekerjaan lantai.</Note>
      </Sec>

      <Sec title="Langkah 1. Buat order">
        <p><b>Menu:</b> Order keluar, lalu <b>Order manual</b>. <b>Siapa:</b> Admin gudang atau Supervisor.</p>
        <Ul items={[
          <><b>Pelanggan</b>: setelah dipilih, aturan pelanggan tampil, misalnya minimal sisa umur simpan atau larangan campur lot.</>,
          <><b>Prioritas</b>: Normal atau Tinggi. Prioritas Tinggi mengirim notifikasi ke Supervisor dan membuat task picking berprioritas tinggi.</>,
          <><b>Tanggal butuh</b>.</>,
          <><b>Tunggu lengkap</b>: bila dicentang, order baru boleh dirilis kalau semua barangnya teralokasi penuh.</>,
          <><b>Barang</b>: SKU dan jumlah.</>,
        ]} />
        <p>Hasil: order berstatus <StatusBadge status="Baru" />. Stok <b>belum</b> berubah. Order dari ERP juga masuk dengan status ini (tombol <b>Simulasi kiriman ERP</b> mensimulasikannya).</p>
      </Sec>

      <Sec title="Langkah 2. Alokasi">
        <p>Buka order dengan mengklik barisnya, lalu klik <b>Alokasikan</b>. Sistem otomatis memilih stok dan menguncinya untuk order ini, sehingga tidak bisa diambil order lain.</p>
        <Sub>Stok yang boleh dialokasikan</Sub>
        <Ul items={[
          <>Berstatus <StatusBadge status="Tersedia" />.</>,
          <>Belum kedaluwarsa dan tidak berada di lokasi yang terkunci.</>,
          <>Memenuhi <b>minimal sisa umur simpan</b> pelanggan, kalau pelanggan punya aturan itu.</>,
          <>Kalau pelanggan melarang campur lot, seluruh barang diambil dari <b>satu lot</b> saja.</>,
        ]} />
        <Sub>Urutan pengambilan (diatur per SKU)</Sub>
        <Ul items={[
          <><b>FEFO</b>: yang paling cepat kedaluwarsa dulu.</>,
          <><b>FIFO</b>: yang paling lama masuk dulu.</>,
          <><b>LIFO</b>: yang paling baru masuk dulu.</>,
        ]} />
        <Sub>Hasil alokasi</Sub>
        <StatusTable head={["Hasil", "Kondisi", "Status order", "Langkah berikutnya"]} rows={[
          ["Dialokasikan", "Semua barang teralokasi penuh", "Dialokasikan", "Rilis picking"],
          ["Dialokasikan", "Hanya sebagian teralokasi dan order tidak diatur tunggu lengkap", "Dialokasikan (ditandai sebagian)", "Boleh dirilis, sisanya menunggu stok"],
          ["Backorder", "Stok kurang, dan tidak ada yang bisa dikirim sebagian atau order diatur tunggu lengkap", "Backorder", "Tunggu stok masuk, lalu klik Alokasi ulang. Admin gudang menerima notifikasi"],
        ]} />
        <p>Stok yang dialokasikan berubah menjadi <StatusBadge status="Dialokasikan" />. Kartu stok mencatat transaksi <b>Alokasi</b>. Jumlah fisik belum berkurang.</p>
        <p>Di detail order, tiap baris menampilkan lot, lokasi, dan jumlah yang dialokasikan, serta kolom <b>Kurang</b> bila ada yang belum terpenuhi.</p>
      </Sec>

      <Sec title="Langkah 3. Rilis picking">
        <p>Klik <b>Rilis picking</b> pada order berstatus Dialokasikan. Sistem membuat satu task <b>Picking</b> per baris alokasi, diurutkan menurut rute rak. Order menjadi <StatusBadge status="Dirilis" />.</p>
        <Note tone="amber">Order <b>tunggu lengkap</b> ditolak dirilis sebelum semua barangnya teralokasi penuh.</Note>
        <p>Dokumen <b>Pick list</b> bisa dicetak dari detail order.</p>
      </Sec>

      <Sec title="Langkah 4. Picking (mobile)">
        <Steps items={[
          <>Buka <code>/mobile</code>, masuk, lalu buka <b>Tugas saya</b>. Ketuk task <b>Picking</b>. Status order menjadi <StatusBadge status="Sedang picking" />.</>,
          <>Scan <b>lokasi</b> yang ditunjuk sistem.</>,
          <>Scan <b>barang</b> (kode SKU, barcode, atau label GS1-128).</>,
          <>Scan <b>lot</b>, bila SKU memakai lot.</>,
          <>Scan <b>nomor seri</b>, bila SKU memakai serial. Seri harus termasuk yang dialokasikan.</>,
          <>Isi <b>jumlah</b>. Barang berpindah ke area packing <code>PACK-01</code>, task <StatusBadge status="Selesai" />.</>,
        ]} />
        <p>Setelah <b>semua</b> task picking order itu selesai, status order otomatis menjadi <StatusBadge status="Sedang packing" />.</p>
        <Sub>Pesan penolakan yang mungkin muncul</Sub>
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow><TableHead>Pesan</TableHead><TableHead>Penyebab dan solusi</TableHead></TableRow></TableHeader><TableBody>
          {([
            ["Salah lokasi", "Anda scan lokasi yang bukan tujuan task. Datangi lokasi yang ditunjuk."],
            ["Lot berbeda dari alokasi", "Lot yang Anda ambil tidak sama dengan alokasi. Mengganti lot butuh izin Supervisor atau Manajer."],
            ["Nomor seri tidak termasuk alokasi", "Seri yang di-scan bukan milik alokasi order ini."],
            ["Jumlah melebihi alokasi", "Anda mengambil lebih dari yang dialokasikan."],
            ["Jumlah kurang dari alokasi", "Barang di rak ternyata kurang. Gunakan tombol Lapor kurang (short pick)."],
          ] as const).map(([a, b]) => <TableRow key={a} className="align-top"><TableCell className="whitespace-normal font-medium">{a}</TableCell><TableCell className="whitespace-normal">{b}</TableCell></TableRow>)}
        </TableBody></Table></div>
        <Sub>Kalau barang di rak kurang (short pick)</Sub>
        <Ul items={[
          <>Petugas memilih <b>Lapor kurang</b> dan mengisi jumlah yang ditemukan.</>,
          <>Kalau ada <b>lokasi lain</b> yang punya stok cukup (SKU dan lot sama), sistem menawarkan lokasi itu.</>,
          <>Kalau tidak ada, task menjadi <StatusBadge status="Exception" />. Sistem otomatis membuat <b>tugas hitung</b> untuk lokasi itu dan memberi notifikasi ke Supervisor.</>,
          <>Supervisor atau Manajer menutup exception di menu <b>Tugas</b>: barang yang ditemukan lanjut ke packing, kekurangannya dilepas dari alokasi, dan stok rak itu <StatusBadge status="Ditahan" /> sampai dihitung ulang.</>,
        ]} />
      </Sec>

      <Sec title="Langkah 5. Packing (mobile)">
        <p><b>Tempat:</b> aplikasi mobile, tab <b>Packing</b>. Order muncul di sini setelah berstatus Sedang packing.</p>
        <Steps items={[
          <>Pilih order. <b>Scan barang</b> satu per satu ke dalam kemasan. Jumlah tidak boleh melebihi yang sudah di-pick.</>,
          <>Pilih <b>jenis kemasan</b> (Karton S, M, L, atau Pallet) dan isi <b>berat</b>.</>,
          <>Klik <b>Tutup kemasan</b>. Label barcode kemasan (<code>PKG-xxxx-n</code>) siap dicetak. Ulangi dengan kemasan baru bila barang belum habis.</>,
          <>Klik <b>Selesai packing</b>.</>,
        ]} />
        <Note tone="amber">Sistem menolak Selesai packing kalau masih ada <b>barang yang belum di-scan</b> atau ada <b>kemasan yang belum ditutup</b>. Kemasan kosong juga tidak bisa ditutup.</Note>
        <p>Hasil: order menjadi <StatusBadge status="Siap kirim" />, nomor <b>Surat jalan</b> (SJ) terbit, dan barang dipindah ke area pengiriman <code>S-STG-01</code> (transaksi Staging). Dokumen <b>Packing list</b> dan <b>Surat jalan</b> bisa dicetak dari web.</p>
      </Sec>

      <Sec title="Langkah 6. Muat dan kirim (mobile)">
        <Steps items={[
          <>Buka tab <b>Muat</b>, pilih order (ditampilkan dengan nomor surat jalan).</>,
          <><b>Scan setiap kemasan</b> saat dimuat ke kendaraan.</>,
          <>Setelah semua dimuat, pilih <b>kurir</b>, isi <b>nomor kendaraan</b>, dan pilih <b>bukti serah terima</b> (Foto atau Tanda tangan).</>,
          <>Klik <b>Kirim</b>.</>,
        ]} />
        <Note tone="amber">Kemasan yang tidak ada di surat jalan ditolak (&quot;jangan dimuat&quot;). Kirim juga ditolak bila masih ada kemasan yang belum dimuat, atau kurir, kendaraan, dan bukti belum diisi.</Note>
        <p>Hasil: order menjadi <StatusBadge status="Dikirim" />. <b>Stok fisik berkurang sekali saja di sini</b>, dengan transaksi <b>Kirim</b> di kartu stok. Sistem juga mengantrekan pesan <b>shipment.confirmed</b> ke ERP.</p>
      </Sec>

      <Sec title="Langkah 7. Konfirmasi ERP">
        <p>Begitu ERP berhasil menerima pesan <b>shipment.confirmed</b>, status order otomatis menjadi <StatusBadge status="Selesai" />. Pantau di menu <b>Log integrasi</b>.</p>
        <p>Kalau ERP sedang tidak bisa dihubungi, pesan berstatus Gagal atau Mencoba ulang, dan order tetap <StatusBadge status="Dikirim" /> sampai pesan berhasil. Pesan yang gagal bisa dikirim ulang dari Log integrasi.</p>
      </Sec>

      <Sec title="Tahan dan batalkan order">
        <Sub>Tahan order</Sub>
        <p>Klik <b>Tahan</b> pada order yang belum Dikirim. Status menjadi <StatusBadge status="Ditahan" />. Klik <b>Lepas tahan</b> untuk mengembalikannya ke status sebelumnya.</p>
        <Sub>Batalkan order</Sub>
        <StatusTable head={["Peran", "Tombol", "Yang terjadi", "Lanjutan"]} rows={[
          ["Admin gudang", "Ajukan pembatalan (alasan wajib)", "Muncul banner pengajuan pembatalan di order. Supervisor dan Manajer dinotifikasi", "Supervisor atau Manajer klik Setujui atau Tolak. Pengaju tidak boleh menyetujui sendiri"],
          ["Supervisor, Manajer", "Batalkan (alasan wajib)", "Order langsung berstatus Dibatalkan", "Alokasi dilepas dan stok kembali Tersedia. Task picking yang belum selesai ikut dibatalkan"],
        ]} />
        <Note tone="red">Order yang sudah <b>Dikirim</b> tidak bisa ditahan atau dibatalkan. Gunakan proses <b>Retur</b>.</Note>
      </Sec>

      <Sec title="Daftar status order keluar">
        <StatusTable rows={[
          ["Baru", "Order tercatat, belum ada stok yang dipesan", "Setelah order dibuat atau diterima dari ERP", "Klik Alokasikan"],
          ["Dialokasikan", "Stok sudah dikunci untuk order", "Setelah alokasi penuh atau sebagian", "Klik Rilis picking"],
          ["Backorder", "Stok tidak cukup", "Setelah alokasi dengan stok kurang", "Tunggu stok masuk, lalu Alokasi ulang"],
          ["Dirilis", "Task picking sudah dibuat", "Setelah Rilis picking", "Petugas mulai picking di mobile"],
          ["Sedang picking", "Sebagian atau semua barang sedang diambil", "Setelah petugas memulai picking", "Selesaikan semua task picking"],
          ["Sedang packing", "Semua barang sudah di-pick, siap dikemas", "Setelah task picking terakhir selesai", "Packing di mobile"],
          ["Siap kirim", "Dikemas lengkap, surat jalan terbit", "Setelah Selesai packing", "Muat dan kirim di mobile"],
          ["Dikirim", "Barang sudah keluar, stok berkurang", "Setelah klik Kirim", "Menunggu konfirmasi ERP"],
          ["Selesai", "ERP sudah menerima konfirmasi pengiriman", "Otomatis setelah pesan ERP berhasil", "Tidak ada. Pengembalian lewat Retur"],
          ["Ditahan", "Order dihentikan sementara", "Setelah klik Tahan", "Klik Lepas tahan"],
          ["Dibatalkan", "Order dibatalkan, stok dilepas", "Setelah pembatalan disetujui atau dilakukan Supervisor atau Manajer", "Tidak ada"],
        ]} />
        <Sub>Status task picking (Papan tugas)</Sub>
        <StatusTable rows={[
          ["Menunggu", "Task dibuat, belum ada petugas", "Setelah Rilis picking", "Supervisor menugaskan, atau petugas mengambil di mobile"],
          ["Ditugaskan", "Sudah ada petugas, belum dimulai", "Setelah ditugaskan atau diambil", "Petugas membuka task"],
          ["Berjalan", "Sedang dikerjakan", "Setelah dimulai", "Scan lokasi, barang, lot, seri, dan jumlah"],
          ["Exception", "Barang di rak kurang dan tidak ada lokasi pengganti", "Setelah Lapor kurang tanpa pengganti", "Supervisor atau Manajer klik Tutup exception"],
          ["Selesai", "Barang sudah dipindah ke area packing", "Setelah pick dikonfirmasi", "Menunggu task lain, lalu packing"],
          ["Dibatalkan", "Task tidak dipakai lagi", "Order dibatalkan, atau exception ditutup tanpa barang", "Tidak ada"],
        ]} />
        <Sub>Perjalanan status stok untuk satu order</Sub>
        <Flow items={["Tersedia", "Dialokasikan", "Dikirim"]} />
        <p className="text-muted-foreground">Stok <StatusBadge status="Tersedia" /> menjadi <StatusBadge status="Dialokasikan" /> saat alokasi, pindah ke PACK-01 lalu S-STG-01 selama picking dan packing, dan baris stok itu <b>dihapus</b> saat Dikirim (jumlah berkurang). Bila order dibatalkan sebelum itu, stok kembali <StatusBadge status="Tersedia" />.</p>
      </Sec>

      <Sec title="Dokumen yang bisa dicetak">
        <Ul items={[
          <><b>Pick list</b>: daftar barang yang harus diambil, dari detail order.</>,
          <><b>Packing list</b>: isi tiap kemasan, tersedia setelah ada kemasan.</>,
          <><b>Surat jalan</b>: tersedia setelah Selesai packing. Cetak ulang diberi cap SALINAN dan tercatat di audit trail.</>,
        ]} />
      </Sec>

      <Sec title="Masalah umum">
        <div className="divide-y rounded-md border">{([
          ["Tombol Alokasikan atau Rilis picking nonaktif", "Peran Anda tidak boleh mengubah order. Hanya Admin gudang dan Supervisor. Operator, Manajer, dan Auditor tidak bisa."],
          ["Order jadi Backorder", "Stok Tersedia tidak cukup, atau tidak memenuhi aturan pelanggan (sisa umur simpan, larangan campur lot). Terima barang dan putaway dulu, lalu klik Alokasi ulang."],
          ["Rilis picking ditolak: tunggu lengkap", "Order diatur harus lengkap. Alokasikan semua barangnya dulu."],
          ["Order tidak muncul di tab Packing atau Muat", "Packing hanya menampilkan order berstatus Sedang packing, dan Muat hanya order Siap kirim. Pastikan tahap sebelumnya selesai."],
          ["Selesai packing ditolak", "Masih ada barang yang belum di-scan, atau ada kemasan belum ditutup."],
          ["Kemasan ditolak saat dimuat", "Kemasan itu bukan bagian dari surat jalan order ini."],
          ["Order tetap Dikirim, tidak jadi Selesai", "ERP belum menerima konfirmasi. Lihat Log integrasi dan kirim ulang."],
          ["Tombol Setujui pembatalan nonaktif", "Anda bukan Supervisor atau Manajer, atau Anda sendiri yang mengajukan pembatalan itu."],
        ] as [string, string][]).map(([q, a]) => <div key={q} className="p-3"><div className="font-medium">{q}</div><div className="mt-1 text-muted-foreground">{a}</div></div>)}</div>
      </Sec>

      <Sec title="Skenario latihan (±10 menit)">
        <Steps items={[
          <>Pastikan ada stok <StatusBadge status="Tersedia" /> (selesaikan putaway barang masuk lebih dulu).</>,
          <>Masuk sebagai <b>Admin gudang</b>. Buka <b>Order keluar</b>, klik <b>Order manual</b>, pilih pelanggan dan satu SKU dengan jumlah kecil.</>,
          <>Buka order, klik <b>Alokasikan</b>, lihat lot dan lokasi yang dipilih, lalu <b>Rilis picking</b>.</>,
          <>Buka <code>/mobile</code>, masuk sebagai petugas, kerjakan task <b>Picking</b> sampai selesai.</>,
          <>Di tab <b>Packing</b>: scan barang, pilih kemasan, isi berat, <b>Tutup kemasan</b>, lalu <b>Selesai packing</b>.</>,
          <>Di tab <b>Muat</b>: scan kemasan, pilih kurir, isi kendaraan dan bukti, lalu <b>Kirim</b>.</>,
          <>Kembali ke web: order berstatus <StatusBadge status="Selesai" /> setelah ERP mengonfirmasi, stok berkurang, dan Surat jalan bisa dicetak.</>,
          <>Coba juga: buat order lagi, lalu <b>Ajukan pembatalan</b> sebagai Admin gudang, dan setujui sebagai Supervisor.</>,
        ]} />
      </Sec>
    </div>
  )
}

/* ---------- tab 4: FAQ ---------- */
function Faq() {
  const items: [string, ReactNode][] = [
    ["Tombol Terima barang tidak muncul", <>Status ASN masih <b>Draft</b>. Klik <b>Konfirmasi dokumen</b> dulu. Tombol juga hilang bila ASN sudah Diterima penuh, Selesai, Ditutup, atau Dibatalkan.</>],
    ["Stok sudah bertambah tetapi barang belum bisa dialokasikan", <>Barang masih di area penerimaan dengan status <b>Dalam proses</b>. Kerjakan putaway di mobile.</>],
    ["Error: Lokasi ... penuh (kapasitas ...)", <>Rak tidak muat. Pilih lokasi lain dengan alasan override, perbesar kapasitas di <b>Master data, Lokasi</b>, atau pindahkan stok lain.</>],
    ["Error: Lokasi ... (BR-09) tidak dikenal", <>Teks <code>(BR-09)</code> ikut terketik. Itu keterangan aturan, bukan kode lokasi. Ketik kodenya saja atau klik <b>Isi contoh</b>.</>],
    ["Error: nomor seri sudah ada di stok", <>Nomor seri harus unik. Gunakan nomor awal yang belum pernah dipakai SKU itu.</>],
    ["Penerimaan saya menjadi Menunggu persetujuan", <>Jumlah melebihi toleransi (bawaan 0%). Supervisor atau Manajer harus menyetujuinya, atau terima sesuai jumlah ASN.</>],
    ["Tombol Setujui nonaktif", <>Salah satu dari: peran Anda tidak berwenang (Admin gudang hanya mengajukan), pengajuan level Manajer sedangkan Anda Supervisor, atau Anda sendiri pengajunya.</>],
    ["Task tidak muncul di Tugas saya (mobile)", <>Task hanya tampil bagi petugas yang ditugaskan, atau bila belum ada petugasnya. Pastikan Anda masuk sebagai petugas yang benar. Tugas hitung ulang tidak tampil bagi petugas yang menghitung pertama.</>],
    ["Hitung ulang: Hitung ulang harus oleh petugas lain", <>Aturan: selisih besar wajib diverifikasi orang lain. Masuk ke mobile dengan petugas yang berbeda.</>],
    ["Data hilang setelah refresh?", <>Tidak. Data tersimpan di browser ini (localStorage). Data kembali ke awal hanya bila memakai tombol <b>Reset data demo</b>, menghapus data situs, atau memakai browser lain.</>],
  ]
  return (
    <div className="space-y-4">
      <Sec title="Pertanyaan umum dan solusi">
        <div className="divide-y rounded-md border">{items.map(([q, a]) => <div key={q} className="p-3"><div className="font-medium">{q}</div><div className="mt-1 text-muted-foreground">{a}</div></div>)}</div>
      </Sec>
      <Sec title="Skenario latihan (±10 menit)">
        <Steps items={[
          <>Masuk sebagai <b>Admin gudang</b>. Buat ASN manual untuk dua SKU, lalu <b>Konfirmasi dokumen</b>.</>,
          <>Check-in kendaraan, lalu <b>Terima barang</b>. Isi qty sesuai ASN dan QC Lulus. Catat nomor GRN dan LPN, lalu cetak GRN.</>,
          <>Buka <b>Stok</b>: barang ada di R-DOCK-01 dengan status Dalam proses.</>,
          <>Buka <b>Tugas</b>: dua task Putaway berstatus Menunggu.</>,
          <>Buka <code>/mobile</code>, masuk sebagai petugas, kerjakan putaway. Coba sekali dengan lokasi berbeda untuk melihat alasan override.</>,
          <>Kembali ke <b>Stok</b>: barang sudah di rak berstatus Tersedia. ASN berstatus Selesai.</>,
          <>Ganti peran ke <b>Supervisor</b>, ajukan <b>Hold</b> pada satu baris stok, lalu lepas lagi. Lihat jejaknya di kartu stok dan <b>Audit trail</b>.</>,
        ]} />
      </Sec>
    </div>
  )
}

export default function PanduanPage() {
  return (
    <>
      <PageHeader title="Panduan pengguna" desc="Penjelasan alur barang masuk, manajemen stok, dan barang keluar, lengkap dengan arti setiap status dan tindakan berikutnya." />
      <Tabs defaultValue="mulai">
        <TabsList className="flex-wrap"><TabsTrigger value="mulai">Mulai di sini</TabsTrigger><TabsTrigger value="inbound">Barang masuk</TabsTrigger><TabsTrigger value="stok">Manajemen stok</TabsTrigger><TabsTrigger value="outbound">Barang keluar</TabsTrigger><TabsTrigger value="faq">Masalah umum</TabsTrigger></TabsList>
        <TabsContent value="mulai" className="pt-4"><Mulai /></TabsContent>
        <TabsContent value="inbound" className="pt-4"><Inbound /></TabsContent>
        <TabsContent value="stok" className="pt-4"><Stok /></TabsContent>
        <TabsContent value="outbound" className="pt-4"><Outbound /></TabsContent>
        <TabsContent value="faq" className="pt-4"><Faq /></TabsContent>
      </Tabs>
    </>
  )
}
