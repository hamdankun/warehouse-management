"use client"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"
import { toast } from "sonner"
import { TODAY, nowIso } from "@/lib/clock"
import { expired, serialHas, sisaUmurPct, splitSerial, sscc, suggestPutaway, used } from "@/lib/domain"
import { readSession } from "@/lib/role"
import { ROLES, accessMatrix } from "@/lib/mock"
import * as seed from "@/lib/seed"
import * as cseed from "@/lib/cargo-seed"
import { RELEASE_DOCS, type Awb, type CargoException, type Flight, type Uld } from "@/lib/cargo-types"
import { awbNo, commodityDocs, releaseBlockers, storageCharge, weightDelta } from "@/lib/cargo"
import { cf } from "@/lib/cargoflash"
import type { CfMsg } from "@/lib/cargoflash"
import type * as T from "@/lib/types"

export type State = {
  items: T.Item[]; locations: T.Location[]; partners: T.Partner[]; stock: T.StockRow[]; tx: T.Tx[]
  inbound: T.Inbound[]; outbound: T.Outbound[]; tasks: T.Task[]; counts: T.Count[]; adjustments: T.Adjustment[]; returns: T.Rma[]
  msgs: T.Msg[]; audit: T.Audit[]; notifs: T.Notif[]; users: T.User[]; settings: T.Settings; cfOnline: boolean; seq: number
  awbs: Awb[]; flights: Flight[]; ulds: Uld[]; exceptions: CargoException[]
}
const initial = (): State => ({
  items: seed.seedItems, locations: seed.seedLocations, partners: seed.seedPartners, stock: seed.seedStock, tx: seed.seedTx(),
  inbound: seed.seedInbound, outbound: seed.seedOutbound, tasks: seed.seedTasks, counts: seed.seedCounts, adjustments: seed.seedAdjustments,
  returns: seed.seedReturns, msgs: seed.seedMsgs, audit: seed.seedAudit, notifs: seed.seedNotifs, users: seed.seedUsers, settings: seed.seedSettings, cfOnline: true, seq: 100,
  awbs: cseed.seedAwbs, flights: cseed.seedFlights, ulds: cseed.seedUlds, exceptions: cseed.seedExceptions,
})

/* ---------- util ---------- */
class Fail extends Error {}
const who = () => readSession()?.nama ?? "Sistem"
const myRole = () => readSession()?.role ?? ""
const firstName = (n: string) => n.split(" ")[0]
const ok = (m: string, d?: string) => { toast.success(m, d ? { description: d } : undefined); return true }
const no = (m: string, d?: string) => { toast.error(m, d ? { description: d } : undefined); return false }
/** Cek hak akses di store (selain tombol disabled di UI): S=setujui, T=kerjakan */
const may = (aksi: string, kind: "S" | "T") => (accessMatrix.find((r) => r.aksi === aksi)?.v[ROLES.indexOf(myRole() as never)] ?? "-").startsWith(kind)
const num = (ids: string[]) => Math.max(0, ...ids.map((i) => Number(i.split("-").pop()) || 0))
const docNo = (prefix: string, ids: string[]) => `${prefix}-2026-${String(num(ids) + 1).padStart(6, "0")}`
const shortNo = (prefix: string, ids: string[], pad = 4) => `${prefix}-${String(num(ids) + 1).padStart(pad, "0")}`
const shortDoc = (prefix: string, ids: string[]) => `${prefix}-2026-${String(num(ids) + 1).padStart(4, "0")}`
const nid = (s: State, p: string) => `${p}${++s.seq}`

function audit(s: State, entitas: string, aksi: string, sebelum = "-", sesudah = "-") {
  s.audit.unshift({ waktu: nowIso(), user: who(), perangkat: "Web · Prototype", entitas, aksi, sebelum, sesudah })
}
function addTx(s: State, o: Omit<T.Tx, "id" | "waktu" | "user"> & { user?: string }) {
  s.tx.push({ id: nid(s, "tx"), waktu: nowIso(), user: who(), ...o })
}
function notify(s: State, id: string, teks: string, tone: T.Notif["tone"], kanal: string, peran: string[]) {
  s.notifs.unshift({ id, teks, waktu: nowIso(), tone, kanal, peran, baca: false })
}
function enqueue(s: State, endpoint: string, ref: string, payload: object, efek?: T.Msg["efek"]) {
  const id = `MSG-${String(num(s.msgs.map((m) => m.id)) + 1)}`
  const online = s.cfOnline
  const m: T.Msg = { id, arah: "Keluar", endpoint, ref, waktu: nowIso(), status: online ? "Berhasil" : "Mencoba ulang", percobaan: 1, pesan: online ? "200 OK" : "503 Service Unavailable — CargoFlash tidak dapat dihubungi; antre dan dicoba ulang", key: crypto.randomUUID(), payload: JSON.stringify(payload, null, 2), efek }
  s.msgs.unshift(m)
  if (online) applyEfek(s, efek)
}
/** Kirim pesan ke CargoFlash lewat antrean idempoten */
const push = (s: State, m: CfMsg) => enqueue(s, m.endpoint, m.ref, m.payload)
function applyEfek(s: State, e?: T.Msg["efek"]) {
  if (!e) return
  if (e.jenis === "outbound-selesai") { const o = s.outbound.find((x) => x.id === e.id); if (o?.status === "Dikirim") { o.status = "Selesai"; audit(s, `Order ${o.id}`, "Status otomatis", "Dikirim", "Selesai (ERP menerima konfirmasi)") } }
}
const itemOf = (s: State, sku: string) => s.items.find((i) => i.sku === sku)!
const locOf = (s: State, k: string) => s.locations.find((l) => l.kode === k)
const rowOf = (s: State, id?: string) => s.stock.find((r) => r.id === id)
const diffStr = (a: object, b: object) => { const k = Object.keys(b) as (keyof typeof b)[]; const d = k.filter((x) => JSON.stringify((a as never)[x]) !== JSON.stringify(b[x])); return { sebelum: d.map((x) => `${String(x)}: ${JSON.stringify((a as never)[x])}`).join("; ") || "-", sesudah: d.map((x) => `${String(x)}: ${JSON.stringify(b[x])}`).join("; ") || "-" } }

/** Pecah baris stok: ambil n unit menjadi baris baru (serial ikut terbagi). n==qty → baris yang sama. */
function takeFromRow(s: State, r: T.StockRow, n: number): T.StockRow {
  if (n >= r.qty) return r
  const [taken, rest] = splitSerial(r.serial, n)
  const nr: T.StockRow = { ...r, id: nid(s, `${r.id.replace(/\d+$/, "")}`), qty: n, serial: taken }
  r.qty -= n; r.serial = rest
  s.stock.push(nr)
  return nr
}
const guardLocation = (s: State, kode: string, item: T.Item, qty: number, exclude?: string) => {
  const l = locOf(s, kode)
  if (!l || !l.aktif) return "Lokasi tidak dikenal atau nonaktif."
  if (l.terkunci) return `Lokasi ${kode} terkunci${l.alasanKunci ? ` (${l.alasanKunci})` : ""}.`
  if (used(s.stock.filter((r) => r.id !== exclude), kode) + qty > l.kapUnit) return `Lokasi ${kode} penuh (kapasitas ${l.kapUnit}).`
  if (item.bahaya && item.zonaIzin.length && !item.zonaIzin.includes(l.zona)) return `Barang berbahaya hanya boleh di ${item.zonaIzin.join(", ")} (FR-MD-12).`
  return ""
}
const newTask = (s: State, o: Partial<T.Task> & Pick<T.Task, "tipe" | "dari" | "ke" | "sku" | "qty">) => {
  const t: T.Task = { id: shortNo("TSK", s.tasks.map((x) => x.id)), ref: "-", status: "Menunggu", petugas: "-", lot: "-", qtyAktual: 0, prio: 2, urutan: locOf(s, o.dari)?.urutan ?? 0, ...o }
  s.tasks.push(t); return t
}
const lockLocs = (s: State, kodes: string[], alasan?: string) => kodes.forEach((k) => { const l = locOf(s, k); if (l) { l.terkunci = !!alasan; l.alasanKunci = alasan } })

/* ---------- actions ---------- */
export type Actions = ReturnType<typeof actions>
const actions = (set: (f: (s: State) => void) => void, get: () => State) => {
  /** Jalankan mutasi; `fn` mengembalikan string = error → draft dibuang (tidak ada perubahan tersimpan) */
  const run = (fn: (s: State) => string | void, success?: string, desc?: string) => {
    try { set((s) => { const r = fn(s); if (r) throw new Fail(r) }) } catch (e) { if (e instanceof Fail) return no(e.message); throw e }
    return success ? ok(success, desc) : true
  }
  return {
    reset: () => { set((s) => { Object.assign(s, initial()) }); ok("Data demo dikembalikan ke kondisi awal") },

    /* --- Auth & pengguna --- */
    login(email: string, pw: string): { ok: boolean; msg: string; user?: T.User } {
      let res: { ok: boolean; msg: string; user?: T.User } = { ok: false, msg: "" }
      set((s) => {
        const u = s.users.find((x) => x.email === email.trim().toLowerCase())
        if (!u) { res = { ok: false, msg: "Email atau kata sandi salah." }; return }
        if (u.status === "Terkunci") { res = { ok: false, msg: "Akun terkunci setelah 5 kali gagal login. Hubungi Admin sistem untuk membukanya." }; return }
        if (u.status === "Nonaktif") { res = { ok: false, msg: "Akun nonaktif." }; return }
        if (pw !== "demo123") {
          u.gagal++
          if (u.gagal >= 5) { u.status = "Terkunci"; notify(s, "N-13", `Akun ${u.nama} terkunci karena gagal login berulang`, "red", "Aplikasi", ["Admin sistem / IT"]); res = { ok: false, msg: "Akun terkunci setelah 5 kali gagal login. Hubungi Admin sistem untuk membukanya." } }
          else res = { ok: false, msg: `Email atau kata sandi salah. Sisa percobaan: ${5 - u.gagal}.` }
          return
        }
        u.gagal = 0; res = { ok: true, msg: "", user: { ...u } }
      })
      return res
    },
    addUser(u: Omit<T.User, "gagal" | "status">) {
      return run((s) => { if (s.users.some((x) => x.email === u.email)) return "Email sudah terdaftar."; s.users.push({ ...u, status: "Aktif", gagal: 0 }); audit(s, `Pengguna ${u.nama}`, "Tambah", "-", `${u.peran}, ${u.gudang}`) }, `Pengguna ${u.nama} ditambahkan`)
    },
    setUserStatus(email: string, status: T.User["status"]) {
      if (!may("Kelola pengguna dan peran", "T")) return no("Hanya Admin sistem / IT yang dapat mengelola pengguna.")
      return run((s) => { const u = s.users.find((x) => x.email === email)!; audit(s, `Pengguna ${u.nama}`, "Ubah status", u.status, status); u.status = status; u.gagal = 0 }, `Status akun → ${status}`)
    },
    setUserRole(email: string, peran: string) {
      if (!may("Kelola pengguna dan peran", "T")) return no("Hanya Admin sistem / IT yang dapat mengelola pengguna.")
      return run((s) => { const u = s.users.find((x) => x.email === email)!; audit(s, `Pengguna ${u.nama}`, "Ubah peran", u.peran, peran); u.peran = peran }, "Peran diubah — tercatat di audit trail")
    },
    updateSettings(p: Partial<T.Settings>) {
      if (!may("Pengaturan sistem dan penomoran", "T")) return no("Hanya Admin sistem / IT yang dapat mengubah pengaturan.")
      return run((s) => { const d = diffStr(s.settings, p); audit(s, "Pengaturan sistem", "Ubah", d.sebelum, d.sesudah); Object.assign(s.settings, p) }, "Pengaturan disimpan — berlaku tanpa restart")
    },

    /* --- Master data (FR-MD) --- */
    addItem(it: T.Item) {
      return run((s) => {
        if (s.items.some((x) => x.sku === it.sku)) return "Kode SKU sudah ada (FR-MD-01)."
        const bar = it.uoms.map((u) => u.barcode).filter(Boolean)
        if (bar.some((b) => s.items.some((x) => x.uoms.some((u) => u.barcode === b)))) return "Barcode sudah dipakai SKU lain (FR-MD-04)."
        s.items.unshift(it); audit(s, `Item ${it.sku}`, "Tambah", "-", it.nama)
      }, `SKU ${it.sku} ditambahkan`)
    },
    addItems(rows: T.Item[]) { return run((s) => { rows.forEach((it) => { s.items.unshift(it); audit(s, `Item ${it.sku}`, "Impor", "-", it.nama) }) }) },
    updateItem(sku: string, patch: Partial<T.Item>) {
      return run((s) => {
        const it = itemOf(s, sku)
        const bar = (patch.uoms ?? []).map((u) => u.barcode).filter(Boolean)
        if (bar.some((b) => s.items.some((x) => x.sku !== sku && x.uoms.some((u) => u.barcode === b)))) return "Barcode sudah dipakai SKU lain (FR-MD-04)."
        const d = diffStr(it, patch); audit(s, `Item ${sku}`, "Ubah", d.sebelum, d.sesudah); Object.assign(it, patch)
      }, `SKU ${sku} diperbarui`, "Perubahan tercatat di riwayat (FR-MD-10)")
    },
    toggleItem(sku: string) {
      return run((s) => { const it = itemOf(s, sku); audit(s, `Item ${sku}`, it.aktif ? "Nonaktifkan" : "Aktifkan", it.aktif ? "Aktif" : "Nonaktif", it.aktif ? "Nonaktif" : "Aktif"); it.aktif = !it.aktif }, "Status SKU diubah", "Dinonaktifkan, bukan dihapus (FR-MD-09)")
    },
    addLocation(l: T.Location) { return run((s) => { if (s.locations.some((x) => x.kode === l.kode)) return "Kode lokasi sudah ada."; s.locations.push(l); audit(s, `Lokasi ${l.kode}`, "Tambah", "-", `${l.zona} · ${l.tipe}`) }, `Lokasi ${l.kode} ditambahkan`) },
    updateLocation(kode: string, patch: Partial<T.Location>) { return run((s) => { const l = locOf(s, kode)!; const d = diffStr(l, patch); audit(s, `Lokasi ${kode}`, "Ubah", d.sebelum, d.sesudah); Object.assign(l, patch) }, `Lokasi ${kode} diperbarui`) },
    toggleLocation(kode: string, f: "terkunci" | "aktif") {
      return run((s) => { const l = locOf(s, kode)!; if (f === "aktif" && l.aktif && used(s.stock, kode) > 0) return "Lokasi masih berisi stok — kosongkan dulu sebelum menonaktifkan."; audit(s, `Lokasi ${kode}`, f === "terkunci" ? (l.terkunci ? "Buka kunci" : "Kunci") : l.aktif ? "Nonaktifkan" : "Aktifkan"); l[f] = !l[f]; if (f === "terkunci") l.alasanKunci = l.terkunci ? "Dikunci manual" : undefined }, "Lokasi diperbarui")
    },
    addPartner(p: T.Partner) { return run((s) => { if (s.partners.some((x) => x.kode === p.kode)) return "Kode partner sudah ada."; s.partners.push(p); audit(s, `Partner ${p.kode}`, "Tambah", "-", p.nama) }, `Partner ${p.kode} ditambahkan`) },
    updatePartner(kode: string, patch: Partial<T.Partner>) { return run((s) => { const p = s.partners.find((x) => x.kode === kode)!; const d = diffStr(p, patch); audit(s, `Partner ${kode}`, "Ubah", d.sebelum, d.sesudah); Object.assign(p, patch) }, `Partner ${kode} diperbarui`) },
    togglePartner(kode: string) { return run((s) => { const p = s.partners.find((x) => x.kode === kode)!; audit(s, `Partner ${kode}`, p.aktif ? "Nonaktifkan" : "Aktifkan"); p.aktif = !p.aktif }, "Status partner diubah") },

    /* --- Inbound (FR-IN) --- */
    createInbound(d: { supplier: string; ref: string; eta: string; baris: { sku: string; qty: number }[] }) {
      let id = ""
      const r = run((s) => {
        id = docNo("ASN", s.inbound.map((x) => x.id))
        s.inbound.unshift({ id, ref: d.ref || "-", supplier: d.supplier, eta: d.eta, status: "Draft", sumber: "Manual", receipts: [], baris: d.baris.map((b) => ({ sku: b.sku, qty: b.qty, uom: itemOf(s, b.sku).uom, diterima: 0 })) })
        audit(s, `ASN ${id}`, "Buat", "-", `${d.baris.length} baris`)
      }, undefined)
      if (r) ok(`${id} dibuat sebagai Draft`, "Konfirmasi dokumen agar berstatus Menunggu.")
      return r
    },
    inboundStatus(id: string, to: string, alasan?: string) {
      const allowed: Record<string, string[]> = { Draft: ["Menunggu", "Dibatalkan"], Menunggu: ["Dibatalkan"], "Diterima sebagian": ["Ditutup"] }
      return run((s) => {
        const d = s.inbound.find((x) => x.id === id)!
        if (!allowed[d.status]?.includes(to)) return `Transisi ${d.status} → ${to} tidak diizinkan.`
        if (to === "Ditutup") { if (!may("Terima di luar toleransi", "S")) return "Penutupan dengan selisih harus disetujui Supervisor/Manajer."; if (!alasan?.trim()) return "Alasan penutupan wajib."; d.tutup = { oleh: who(), alasan: alasan.trim() } }
        audit(s, `ASN ${id}`, "Ubah status", d.status, to + (alasan ? ` (${alasan})` : "")); d.status = to
      }, `${id} → ${to}`)
    },
    checkIn(id: string, plat: string, supir: string) { return run((s) => { s.inbound.find((x) => x.id === id)!.checkin = { plat, supir, tiba: nowIso() }; notify(s, "N-02", `Kendaraan ${plat} check-in di dock untuk ${id}`, "blue", "Aplikasi", ["Supervisor", "Admin gudang"]) }, "Check-in kendaraan tercatat") },
    checkOut(id: string) { return run((s) => { const c = s.inbound.find((x) => x.id === id)!.checkin; if (c) c.selesai = nowIso() }, "Selesai bongkar tercatat") },

    /** Penerimaan: validasi atribut (BR-08), seri unik (BR-07), toleransi (BR-06), selisih (FR-IN-05) */
    receive(id: string, p: { lines: { sku: string; qty: number; lot: string; prod?: string; exp?: string; serialStart?: string; kondisi?: string }[]; qc: T.Receipt["qc"]; selisih: T.Selisih[]; blind?: boolean; catatan?: string }) {
      let msg = ""
      const r = run((s) => {
        const d = s.inbound.find((x) => x.id === id)!
        if (!["Menunggu", "Sedang diterima", "Diterima sebagian"].includes(d.status)) return `Dokumen berstatus ${d.status} tidak dapat menerima barang.`
        if (p.blind && !may("Terima di luar toleransi", "S")) return "Blind receiving hanya dengan izin Supervisor/Manajer (FR-IN-02)."
        const rcv: T.RcvLine[] = []; let over = false; const warn: string[] = []
        for (const l of p.lines.filter((x) => x.qty > 0)) {
          const it = itemOf(s, l.sku); const line = d.baris.find((b) => b.sku === l.sku)
          if (!line && !p.blind) return `SKU ${l.sku} tidak ada di dokumen — gunakan blind receiving dengan izin supervisor.`
          if (it.lot && !l.lot.trim()) return `${l.sku}: lot wajib diisi (BR-08).`
          if (it.exp && !l.exp) return `${l.sku}: tanggal kedaluwarsa wajib diisi (BR-08).`
          let serial: T.Serial | undefined
          if (it.serial) {
            const m = l.serialStart?.trim().match(/^(.*?)(\d+)$/)
            if (!m) return `${l.sku}: nomor seri awal wajib diisi (BR-08).`
            serial = { p: m[1], a: Number(m[2]), b: Number(m[2]) + l.qty - 1, w: m[2].length }
            const clash = s.stock.find((r) => r.sku === l.sku && r.serial && r.serial.p === serial!.p && r.serial.a <= serial!.b && serial!.a <= r.serial.b)
            if (clash) return `${l.sku}: nomor seri sudah ada di stok (${clash.lokasi}) — BR-07.`
          }
          if (it.exp && l.exp && it.minUmurPct && sisaUmurPct({ prod: l.prod, exp: l.exp }) < it.minUmurPct) warn.push(`${l.sku} di bawah sisa umur simpan minimum ${it.minUmurPct}%`)
          const tol = it.toleransi || s.settings.toleransi
          if (line && line.diterima + l.qty > line.qty * (1 + tol / 100)) over = true
          rcv.push({ sku: l.sku, qty: l.qty, lot: l.lot.trim() || "-", prod: l.prod, exp: l.exp, serial })
        }
        if (!rcv.length) return "Isi jumlah diterima minimal satu baris."
        if (p.selisih.some((x) => !x.alasan.trim())) return "Alasan selisih wajib diisi (FR-IN-05)."
        const grn = docNo("GRN", s.inbound.flatMap((x) => x.receipts.map((r) => r.id)))
        const receipt: T.Receipt = { id: grn, waktu: nowIso(), user: who(), qc: p.qc, status: "Diposting", lines: rcv, selisih: p.selisih, blind: p.blind, catatan: [p.catatan, ...warn].filter(Boolean).join("; ") || undefined }
        if (over && !may("Terima di luar toleransi", "S")) {
          receipt.status = "Menunggu persetujuan"; d.receipts.push(receipt)
          notify(s, "N-03", `Penerimaan ${grn} (${d.id}) di luar toleransi menunggu persetujuan`, "amber", "Aplikasi, email", ["Supervisor", "Manajer"])
          msg = `${grn} menunggu persetujuan — di luar toleransi, stok belum masuk (BR-06)`; return
        }
        postReceipt(s, d, receipt); d.receipts.push(receipt)
        if (over) audit(s, `GRN ${grn}`, "Setujui kelebihan", "-", "Di luar toleransi disetujui")
        if (warn.length) msg = warn.join("; ")
        d.status = d.baris.every((b) => b.diterima >= b.qty) ? "Diterima penuh" : "Diterima sebagian"
        if (p.selisih.length) notify(s, "N-03", `Selisih penerimaan ${grn}: ${p.selisih.map((x) => `${x.jenis} ${x.qty} ${x.sku}`).join(", ")}`, "amber", "Aplikasi, email", ["Supervisor"])
        msg = msg || `${grn} dibuat — status ${d.status}`
      })
      if (r) toast[msg.startsWith("GRN") || msg.includes(" dibuat") ? "success" : "warning"](msg, { description: "Tugas putaway dibuat otomatis (BR-09) bila QC lulus." })
      return r
    },
    decideReceipt(id: string, rid: string, approve: boolean) {
      return run((s) => {
        if (!may("Terima di luar toleransi", "S")) return "Hanya Supervisor/Manajer yang dapat menyetujui."
        const d = s.inbound.find((x) => x.id === id)!; const r = d.receipts.find((x) => x.id === rid)!
        if (r.status !== "Menunggu persetujuan") return "Penerimaan sudah diproses."
        if (!approve) { r.status = "Ditolak"; audit(s, `GRN ${rid}`, "Tolak", "Menunggu persetujuan", "Ditolak"); return }
        postReceipt(s, d, r); d.status = d.baris.every((b) => b.diterima >= b.qty) ? "Diterima penuh" : "Diterima sebagian"; audit(s, `GRN ${rid}`, "Setujui", "Menunggu persetujuan", "Diposting")
      }, approve ? `${rid} disetujui — stok masuk` : `${rid} ditolak`)
    },
    /** FR-IN-12: batalkan penerimaan sebelum putaway lewat transaksi pembalik (BR-16) */
    cancelReceipt(id: string, rid: string, alasan: string) {
      return run((s) => {
        if (!may("Terima di luar toleransi", "S")) return "Pembatalan penerimaan butuh persetujuan Supervisor/Manajer."
        if (!alasan.trim()) return "Alasan wajib."
        const d = s.inbound.find((x) => x.id === id)!; const r = d.receipts.find((x) => x.id === rid)!
        if (r.status !== "Diposting") return "Hanya penerimaan berstatus Diposting yang dapat dibatalkan."
        const rows = r.lines.map((l) => rowOf(s, l.rowId))
        if (rows.some((x) => !x || !["R-DOCK-01", "QC-01"].includes(x.lokasi))) return "Sudah diputaway — gunakan penyesuaian/retur, bukan pembatalan."
        r.lines.forEach((l) => { const row = rowOf(s, l.rowId)!; addTx(s, { jenis: "Pembalik terima", sku: row.sku, dari: row.lokasi, ke: "-", lot: row.lot, qty: -row.qty, delta: -row.qty, dok: rid, alasan, sebelum: row.status, serial: row.serial }); const b = d.baris.find((x) => x.sku === l.sku); if (b) b.diterima -= l.qty; s.stock.splice(s.stock.indexOf(row), 1) })
        s.tasks.filter((t) => t.ref === id && t.status !== "Selesai" && r.lines.some((l) => l.rowId === t.rowId)).forEach((t) => { t.status = "Dibatalkan" })
        r.status = "Dibatalkan"; d.status = d.baris.some((b) => b.diterima > 0) ? "Diterima sebagian" : "Menunggu"; audit(s, `GRN ${rid}`, "Batalkan", "Diposting", `Dibatalkan: ${alasan}`)
      }, "Penerimaan dibatalkan lewat transaksi pembalik")
    },

    /* --- Tugas (putaway, picking, dst) --- */
    claimTask(id: string) { return run((s) => { const t = s.tasks.find((x) => x.id === id)!; if (t.petugas !== "-" && t.petugas !== firstName(who())) return "Tugas sudah diambil petugas lain."; t.petugas = firstName(who()); if (t.status === "Menunggu") t.status = "Ditugaskan" }, "Tugas diambil") },
    assignTask(id: string, petugas: string) {
      if (!may("Setujui selisih cycle count", "S")) return no("Hanya Supervisor/Manajer yang dapat menugaskan ulang.")
      return run((s) => { const t = s.tasks.find((x) => x.id === id)!; if (["Selesai", "Dibatalkan"].includes(t.status)) return "Tugas sudah selesai."; t.petugas = petugas; if (petugas === "-") { if (t.status === "Ditugaskan") t.status = "Menunggu" } else if (t.status === "Menunggu") t.status = "Ditugaskan" }, `${id} ditugaskan ke ${petugas} — progres tidak hilang`)
    },
    startTask(id: string) {
      return run((s) => {
        const t = s.tasks.find((x) => x.id === id)!
        if (!["Ditugaskan", "Exception"].includes(t.status)) return t.status === "Berjalan" ? undefined : "Ambil tugas dulu."
        t.status = "Berjalan"; t.mulai ||= nowIso()
        if (t.tipe === "Picking") { const o = s.outbound.find((x) => x.id === t.ref); if (o?.status === "Dirilis") { o.status = "Sedang picking"; audit(s, `Order ${o.id}`, "Status", "Dirilis", "Sedang picking") } }
      })
    },
    /** Putaway: scan lokasi; beda dari saran → override dengan alasan (FR-IN-07) */
    completePutaway(id: string, lokasi: string, alasan?: string) {
      return run((s) => {
        const t = s.tasks.find((x) => x.id === id)!; const row = rowOf(s, t.rowId)!; const it = itemOf(s, row.sku)
        const bad = guardLocation(s, lokasi, it, row.qty, row.id); if (bad) return bad
        const override = lokasi !== t.ke
        if (override && !alasan?.trim()) return `Lokasi berbeda dari saran (${t.ke}). Isi alasan override.`
        const dari = row.lokasi; const sebelum = row.status
        row.lokasi = lokasi; if (["Dalam proses"].includes(row.status)) row.status = "Tersedia"
        addTx(s, { jenis: "Putaway", sku: row.sku, dari, ke: lokasi, lot: row.lot, qty: row.qty, delta: 0, sebelum, sesudah: row.status, dok: t.id, alasan: override ? `Override: ${alasan}` : undefined, serial: row.serial })
        if (override) audit(s, `Tugas ${t.id}`, "Override putaway", t.ke, `${lokasi} (${alasan})`)
        t.status = "Selesai"; t.qtyAktual = row.qty; t.selesai = nowIso(); t.petugas = t.petugas === "-" ? firstName(who()) : t.petugas
        const d = s.inbound.find((x) => x.id === t.ref)
        if (d && d.baris.every((b) => b.diterima >= b.qty) && !s.tasks.some((x) => x.ref === d.id && x.tipe === "Putaway" && !["Selesai", "Dibatalkan"].includes(x.status))) {
          d.status = "Selesai"; const grn = d.receipts.filter((r) => r.status === "Diposting").at(-1)
          enqueue(s, "receipt.confirmed", d.id, { event: "receipt.confirmed", grn: grn?.id, po: d.ref, lines: d.receipts.flatMap((r) => r.lines.map((l) => ({ sku: l.sku, qty: l.qty, lot: l.lot, serial: l.serial ? `${l.serial.p}${l.serial.a}…${l.serial.b}` : undefined }))) })
          audit(s, `ASN ${d.id}`, "Status", "Diterima penuh", "Selesai (GRN dikirim ke ERP)")
        }
      }, "Putaway dikonfirmasi — stok Tersedia di lokasi tujuan")
    },
    /** Picking: validasi lot (OUT-05) dan seri; barang pindah ke area packing, stok baru berkurang saat Dikirim */
    completePick(id: string, p: { lokasi: string; lot: string; serial?: string; qty: number; izinLot?: boolean }) {
      return run((s) => {
        const t = s.tasks.find((x) => x.id === id)!; const row = rowOf(s, t.rowId)!; const it = itemOf(s, row.sku)
        if (p.lokasi !== t.dari) return `Salah lokasi. Tuju ${t.dari}.`
        if (it.lot && p.lot !== t.lot && !(p.izinLot && may("Terima di luar toleransi", "S"))) return `Lot ${p.lot} berbeda dari alokasi (${t.lot}). Penggantian lot butuh izin supervisor.`
        if (it.serial && !serialHas(row.serial, p.serial ?? "")) return `Nomor seri tidak termasuk alokasi (${row.serial ? `${row.serial.p}${row.serial.a}…${row.serial.b}` : "-"}).`
        if (p.qty > t.qty) return `Jumlah melebihi alokasi (${t.qty}).`
        if (p.qty < t.qty) return `Jumlah kurang dari alokasi (${t.qty}). Gunakan "Lapor kurang".`
        const dari = row.lokasi; row.lokasi = t.ke
        addTx(s, { jenis: "Ambil (picking)", sku: row.sku, dari, ke: t.ke, lot: row.lot, qty: row.qty, delta: 0, sebelum: row.status, sesudah: row.status, dok: t.id, serial: row.serial })
        t.status = "Selesai"; t.qtyAktual = p.qty; t.selesai = nowIso(); t.mulai ||= nowIso(); t.petugas = t.petugas === "-" ? firstName(who()) : t.petugas
        const o = s.outbound.find((x) => x.id === t.ref)!
        if (o.status === "Dirilis") o.status = "Sedang picking"
        if (!s.tasks.some((x) => x.ref === o.id && x.tipe === "Picking" && x.status !== "Selesai" && x.status !== "Dibatalkan")) { o.status = "Sedang packing"; audit(s, `Order ${o.id}`, "Status", "Sedang picking", "Sedang packing") }
      }, "Pick selesai — barang ke area packing")
    },
    /** Short pick (BR-17): tawarkan lokasi lain; bila tidak ada → Exception + tugas hitung */
    reportShort(id: string, found: number): { alt?: string } {
      const res: { alt?: string } = {}
      run((s) => {
        const t = s.tasks.find((x) => x.id === id)!; const missing = t.qty - found
        if (missing <= 0 || found < 0) return "Jumlah ditemukan harus kurang dari alokasi."
        const alt = s.stock.find((r) => r.sku === t.sku && r.status === "Tersedia" && r.lokasi !== t.dari && !locOf(s, r.lokasi)?.terkunci && r.qty >= missing && (r.lot === t.lot || !itemOf(s, t.sku).lot))
        t.qtyAktual = found
        if (alt) { res.alt = alt.lokasi; t.catatan = `Short pick ${missing}: tawarkan ${alt.lokasi}`; return }
        t.status = "Exception"; t.catatan = `Barang tidak ketemu: hanya ${found} unit di rak`
        notify(s, "N-07", `Tugas ${t.id} berstatus Exception (short pick ${t.sku})`, "red", "Aplikasi", ["Supervisor"])
        const o = s.outbound.find((x) => x.id === t.ref); if (o) o.sebagian = true
        s.counts.unshift({ id: shortDoc("CC", s.counts.map((c) => c.id)), lingkup: `Lokasi ${t.dari}`, lokasi: [t.dari], jenis: "Dipicu short pick", jadwal: "Sekali", status: "Menunggu", petugas: "-", pemicu: `Short pick ${t.id}`, lines: [] })
        newTask(s, { tipe: "Hitung", ref: s.counts[0].id, dari: t.dari, ke: "-", sku: t.sku, lot: t.lot, qty: 0, prio: 1 })
      })
      return res
    },
    /** Pakai lokasi alternatif: bagian yang ditemukan diselesaikan, kekurangan dialihkan ke tugas pick baru */
    acceptAlt(id: string) {
      return run((s) => {
        const t = s.tasks.find((x) => x.id === id)!; const f = t.qtyAktual; const m = t.qty - f
        const alt = s.stock.find((r) => r.sku === t.sku && r.status === "Tersedia" && r.lokasi !== t.dari && r.qty >= m)
        if (!alt) return "Lokasi alternatif sudah tidak tersedia."
        const o = s.outbound.find((x) => x.id === t.ref)!; const line = o.baris.find((b) => b.sku === t.sku)!
        const aIdx = line.alloc.findIndex((x) => x.rowId === t.rowId); const R = rowOf(s, t.rowId)!
        const part = takeFromRow(s, alt, m); part.status = "Dialokasikan"; part.ref = o.id
        newTask(s, { tipe: "Picking", ref: o.id, dari: part.lokasi, ke: "PACK-01", sku: t.sku, lot: part.lot, qty: m, rowId: part.id, prio: t.prio, petugas: t.petugas, status: "Ditugaskan" })
        line.alloc.push({ rowId: part.id, lokasi: part.lokasi, lot: part.lot, exp: part.exp, qty: m })
        if (f > 0) { const picked = takeFromRow(s, R, f); picked.lokasi = "PACK-01"; line.alloc[aIdx] = { ...line.alloc[aIdx], rowId: picked.id, qty: f }; t.rowId = picked.id; t.qty = f; t.status = "Selesai"; t.selesai = nowIso() }
        else { line.alloc.splice(aIdx, 1); t.status = "Dibatalkan" }
        R.status = "Ditahan"; R.ref = undefined; R.alasan = "Short pick — menunggu hitung"
      }, "Lokasi alternatif dipakai — tugas pick baru dibuat")
    },
    resolveException(id: string) {
      return run((s) => {
        if (!may("Setujui selisih cycle count", "S")) return "Hanya Supervisor/Manajer yang dapat menutup exception."
        const t = s.tasks.find((x) => x.id === id)!; if (t.status !== "Exception") return "Tugas bukan Exception."
        const o = s.outbound.find((x) => x.id === t.ref)!; const line = o.baris.find((b) => b.sku === t.sku)!
        const aIdx = line.alloc.findIndex((x) => x.rowId === t.rowId); const R = rowOf(s, t.rowId)!; const f = t.qtyAktual; const m = t.qty - f
        if (f > 0) { const picked = takeFromRow(s, R, f); picked.lokasi = "PACK-01"; line.alloc[aIdx] = { ...line.alloc[aIdx], rowId: picked.id, qty: f }; t.rowId = picked.id; t.qty = f; t.status = "Selesai" }
        else { line.alloc.splice(aIdx, 1); t.status = "Dibatalkan" }
        line.teralokasi -= m; R.status = "Ditahan"; R.ref = undefined; R.alasan = "Short pick — menunggu hitung"; t.selesai = nowIso()
        audit(s, `Tugas ${id}`, "Tutup exception", "Exception", `Selesai dengan ${f} dari ${f + m}`)
        if (!s.tasks.some((x) => x.ref === o.id && x.tipe === "Picking" && !["Selesai", "Dibatalkan"].includes(x.status))) o.status = "Sedang packing"
      }, "Exception ditutup — kekurangan ditahan menunggu hitung")
    },

    /* --- Stok (FR-INV) --- */
    moveStock(rowId: string, qty: number, to: string, alasan?: string) {
      return run((s) => {
        const r = rowOf(s, rowId)!; const it = itemOf(s, r.sku)
        if (r.status !== "Tersedia") return `Stok berstatus ${r.status} tidak boleh dipindah ke area picking.`
        if (qty <= 0 || qty > r.qty) return `Jumlah harus 1–${r.qty}.`
        if (locOf(s, r.lokasi)?.terkunci) return `Lokasi asal ${r.lokasi} terkunci (BR-19).`
        const bad = guardLocation(s, to, it, qty); if (bad) return bad
        const dari = r.lokasi; const part = takeFromRow(s, r, qty); part.lokasi = to
        addTx(s, { jenis: "Pindah", sku: r.sku, dari, ke: to, lot: r.lot, qty, delta: 0, dok: "Pindah manual", alasan, serial: part.serial })
      }, "Stok dipindah — tercatat di kartu stok")
    },
    setStockStatus(rowId: string, status: T.StockStatus, alasan: string) {
      return run((s) => {
        if (!may("Hold dan lepas hold stok", "S")) return "Ubah status stok butuh persetujuan Supervisor/Manajer."
        if (!alasan.trim()) return "Alasan wajib diisi."
        const r = rowOf(s, rowId)!
        if (r.status === "Dialokasikan") return "Stok terkunci untuk order — batalkan alokasi dulu."
        const sebelum = r.status; r.status = status; r.alasan = alasan
        addTx(s, { jenis: "Ubah status", sku: r.sku, dari: r.lokasi, ke: r.lokasi, lot: r.lot, qty: r.qty, delta: 0, sebelum, sesudah: status, dok: "Ubah status", alasan, serial: r.serial })
        if (sebelum === "Karantina" && status === "Tersedia" && r.lokasi === "QC-01") {
          const sg = suggestPutaway(s.stock, s.locations, itemOf(s, r.sku), r.lot, r.qty)
          r.status = "Dalam proses"
          newTask(s, { tipe: "Putaway", ref: s.inbound.find((d) => d.id === r.ref)?.id ?? "-", dari: "QC-01", ke: sg.kode, sku: r.sku, lot: r.lot, qty: r.qty, rowId: r.id })
        }
      }, `Status stok → ${status}`, "Dicatat sebagai transaksi baru dengan alasan (bagian 8)")
    },
    runExpiryJob() {
      let n = 0
      run((s) => { s.stock.filter((r) => expired(r) && ["Tersedia", "Karantina", "Ditahan"].includes(r.status)).forEach((r) => { const b = r.status; r.status = "Kedaluwarsa"; n++; addTx(s, { jenis: "Ubah status", sku: r.sku, dari: r.lokasi, ke: r.lokasi, lot: r.lot, qty: r.qty, delta: 0, sebelum: b, sesudah: "Kedaluwarsa", dok: "Job tengah malam", alasan: `Lewat ${r.exp} (BR-15)`, user: "Sistem" }); audit(s, `Stok ${r.sku}/${r.lot}`, "Status otomatis", b, "Kedaluwarsa") }) })
      n ? ok(`${n} baris stok berubah menjadi Kedaluwarsa`, "Tercatat di kartu stok") : toast.info("Tidak ada stok yang melewati tanggal kedaluwarsa")
    },
    createReplenishment(sku: string) {
      return run((s) => {
        const it = itemOf(s, sku); const pf = s.locations.find((l) => l.tipe === "Pick face" && s.stock.some((r) => r.lokasi === l.kode && r.sku === sku))
        const src = s.stock.find((r) => r.sku === sku && r.status === "Tersedia" && locOf(s, r.lokasi)?.tipe === "Simpan")
        if (!pf || !src) return "Tidak ada pick face atau stok cadangan untuk SKU ini."
        if (s.tasks.some((t) => t.tipe === "Replenishment" && t.sku === sku && !["Selesai", "Dibatalkan"].includes(t.status))) return "Tugas replenishment untuk SKU ini sudah ada."
        newTask(s, { tipe: "Replenishment", dari: src.lokasi, ke: pf.kode, sku, lot: src.lot, qty: Math.min(src.qty, it.min), rowId: src.id, prio: 1 })
      }, "Tugas replenishment dibuat", "Diurutkan menurut prioritas (FR-INV-12)")
    },
    completeMoveTask(id: string) {
      return run((s) => {
        const t = s.tasks.find((x) => x.id === id)!; const r = rowOf(s, t.rowId)!; const it = itemOf(s, t.sku)
        const bad = guardLocation(s, t.ke, it, t.qty); if (bad) return bad
        const part = takeFromRow(s, r, Math.min(t.qty, r.qty)); const dari = part.lokasi; part.lokasi = t.ke
        addTx(s, { jenis: t.tipe === "Replenishment" ? "Replenishment" : "Pindah", sku: t.sku, dari, ke: t.ke, lot: t.lot, qty: part.qty, delta: 0, dok: t.id, serial: part.serial })
        t.status = "Selesai"; t.qtyAktual = part.qty; t.selesai = nowIso(); t.petugas = t.petugas === "-" ? firstName(who()) : t.petugas
      }, "Tugas pindah selesai")
    },

    /* --- Penyesuaian (FR-INV-05, BR-11/12) --- */
    requestAdjustment(p: { rowId: string; sesudah: number; alasan: string }) {
      let id = ""
      const r = run((s) => {
        const row = rowOf(s, p.rowId)!; if (p.sesudah < 0) return "Stok tidak boleh negatif (BR-01)."
        const sel = p.sesudah - row.qty; if (!sel) return "Tidak ada selisih."; if (!p.alasan.trim()) return "Alasan wajib."
        const level = Math.abs(sel) <= s.settings.ambangUnit || (Math.abs(sel) / row.qty) * 100 <= s.settings.ambangPct ? "Supervisor" : "Manajer"
        id = docNo("ADJ", s.adjustments.map((a) => a.id))
        s.adjustments.unshift({ id, sku: row.sku, lokasi: row.lokasi, lot: row.lot, sebelum: row.qty, sesudah: p.sesudah, selisih: sel, alasan: p.alasan.trim(), pengaju: who(), status: "Menunggu persetujuan", level, rowId: row.id, waktu: nowIso() })
        notify(s, "N-08", `Penyesuaian ${id} (${sel > 0 ? "+" : ""}${sel} unit) menunggu persetujuan ${level.toLowerCase()}`, "amber", "Aplikasi, email", level === "Manajer" ? ["Manajer"] : ["Supervisor", "Manajer"])
        audit(s, `Penyesuaian ${id}`, "Ajukan", `${row.sku} @${row.lokasi}: ${row.qty}`, String(p.sesudah))
      })
      if (r) ok(`${id} diajukan`, "Stok belum berubah sampai disetujui orang lain (BR-12).")
      return r
    },
    decideAdjustment(id: string, approve: boolean) {
      return run((s) => {
        const a = s.adjustments.find((x) => x.id === id)!
        if (a.status !== "Menunggu persetujuan") return "Sudah diproses."
        if (a.pengaju === who()) return "Pemisahan tugas (BR-12): pengaju tidak boleh menyetujui pengajuannya sendiri."
        if (!may("Penyesuaian stok", "S")) return "Anda tidak berwenang menyetujui penyesuaian."
        if (a.level === "Manajer" && myRole() !== "Manajer") return "Di atas ambang supervisor (BR-11): wajib disetujui Manajer gudang."
        if (!approve) { a.status = "Ditolak"; audit(s, `Penyesuaian ${id}`, "Tolak", "Menunggu persetujuan", "Ditolak"); return }
        applyAdjustment(s, a)
      }, approve ? `${id} disetujui` : `${id} ditolak`, approve ? "Transaksi penyesuaian dibuat; stock.adjusted diantrekan ke ERP." : "Stok tidak berubah.")
    },

    /* --- Order keluar (FR-OUT) --- */
    createOutbound(d: { pelanggan: string; prioritas: "Normal" | "Tinggi"; butuh: string; tungguLengkap: boolean; baris: { sku: string; qty: number }[] }) {
      let id = ""
      const r = run((s) => {
        id = docNo("SO", s.outbound.map((x) => x.id))
        s.outbound.unshift({ id, ref: "-", pelanggan: d.pelanggan, prioritas: d.prioritas, butuh: d.butuh, status: "Baru", cutoff: s.settings.cutoff, tungguLengkap: d.tungguLengkap, pkgs: [], baris: d.baris.map((b) => ({ sku: b.sku, qty: b.qty, uom: itemOf(s, b.sku).uom, teralokasi: 0, alloc: [], dikirim: 0 })) })
        if (d.prioritas === "Tinggi") notify(s, "N-04", `Order prioritas tinggi masuk: ${id}`, "red", "Aplikasi", ["Supervisor"])
        audit(s, `Order ${id}`, "Buat", "-", `${d.baris.length} baris`)
      })
      if (r) ok(`${id} dibuat — status Baru`, "Lanjutkan dengan Alokasikan.")
      return r
    },
    allocate(id: string) {
      let res = ""
      const r = run((s) => {
        const o = s.outbound.find((x) => x.id === id)!
        if (!["Baru", "Backorder"].includes(o.status)) return `Order berstatus ${o.status} tidak dapat dialokasikan.`
        const cust = s.partners.find((p) => p.nama === o.pelanggan)
        let short = 0
        for (const line of o.baris) {
          const it = itemOf(s, line.sku); let need = line.qty - line.teralokasi
          let cands = s.stock.filter((r) => r.sku === line.sku && r.status === "Tersedia" && !expired(r) && !locOf(s, r.lokasi)?.terkunci && (!cust?.minUmurPct || sisaUmurPct(r) >= cust.minUmurPct))
          const sortKey = (r: T.StockRow) => (it.aturan === "FEFO" ? (r.exp ?? "9999") + r.tgl : it.aturan === "LIFO" ? String.fromCharCode(...[...r.tgl].map((c) => 219 - c.charCodeAt(0))) : r.tgl)
          cands = cands.sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
          if (cust?.noMixLot && it.lot) { const lots = [...new Set(cands.map((r) => r.lot))]; const good = lots.find((l) => cands.filter((r) => r.lot === l).reduce((a, r) => a + r.qty, 0) >= need); cands = good ? cands.filter((r) => r.lot === good) : [] }
          for (const r of cands) {
            if (need <= 0) break
            const take = Math.min(need, r.qty); const part = takeFromRow(s, r, take)
            const sebelum = part.status; part.status = "Dialokasikan"; part.ref = o.id; need -= take
            line.alloc.push({ rowId: part.id, lokasi: part.lokasi, lot: part.lot, exp: part.exp, qty: take }); line.teralokasi += take
            addTx(s, { jenis: "Alokasi", sku: line.sku, dari: part.lokasi, ke: part.lokasi, lot: part.lot, qty: take, delta: 0, sebelum, sesudah: "Dialokasikan", dok: o.id, serial: part.serial })
          }
          short += need
        }
        const any = o.baris.some((b) => b.teralokasi > 0)
        if (!short) { o.status = "Dialokasikan"; o.sebagian = false; res = "penuh" }
        else if (any && !o.tungguLengkap) { o.status = "Dialokasikan"; o.sebagian = true; res = "sebagian" }
        else { o.status = "Backorder"; res = "backorder"; notify(s, "N-05", `Order ${o.id} berstatus Backorder (kurang ${short} unit)`, "amber", "Aplikasi, email ringkasan harian", ["Admin gudang"]) }
        audit(s, `Order ${o.id}`, "Alokasi", "Baru", `${o.status} (${res})`)
      })
      if (r) res === "penuh" ? ok("Alokasi penuh", "Lot dipilih sesuai FEFO/FIFO dan aturan pelanggan (BR-03/04/05).") : res === "sebagian" ? toast.warning("Alokasi sebagian — dapat dirilis, sisanya menunggu stok") : toast.warning("Backorder — stok kurang", { description: "Lihat kolom Kurang per baris." })
      return r
    },
    releaseOrder(id: string) {
      return run((s) => {
        const o = s.outbound.find((x) => x.id === id)!
        if (o.status !== "Dialokasikan") return `Order berstatus ${o.status} tidak dapat dirilis.`
        if (o.tungguLengkap && o.baris.some((b) => b.teralokasi < b.qty)) return "Order 'tunggu lengkap' belum dapat dirilis sebelum semua baris teralokasi."
        for (const line of o.baris) for (const a of line.alloc) { if (s.tasks.some((t) => t.rowId === a.rowId && t.tipe === "Picking" && t.status !== "Dibatalkan")) continue; newTask(s, { tipe: "Picking", ref: o.id, dari: a.lokasi, ke: "PACK-01", sku: line.sku, lot: a.lot, qty: a.qty, rowId: a.rowId, prio: o.prioritas === "Tinggi" ? 1 : 2 }) }
        o.status = "Dirilis"; audit(s, `Order ${id}`, "Rilis", "Dialokasikan", "Dirilis")
      }, "Dirilis — tugas picking dibuat", "Urutan tugas mengikuti rute rak (FR-OUT-04)")
    },
    holdOrder(id: string) {
      return run((s) => {
        if (!may("Hold dan lepas hold stok", "S") && !may("Buat dan ubah order masuk dan keluar", "T")) return "Tidak berwenang."
        const o = s.outbound.find((x) => x.id === id)!
        if (o.status === "Ditahan") { o.status = o.sebelumHold ?? "Dialokasikan"; audit(s, `Order ${id}`, "Lepas tahan", "Ditahan", o.status); return }
        if (["Dikirim", "Selesai", "Dibatalkan"].includes(o.status)) return "Tidak dapat ditahan setelah Dikirim."
        o.sebelumHold = o.status; o.status = "Ditahan"; audit(s, `Order ${id}`, "Tahan", o.sebelumHold, "Ditahan")
      }, "Status order diperbarui")
    },
    /** Pembatalan: Admin gudang mengajukan, Supervisor/Manajer menyetujui (US-08, BR-12) */
    cancelOrder(id: string, alasan: string) {
      let requested = false
      const r = run((s) => {
        const o = s.outbound.find((x) => x.id === id)!
        if (["Dikirim", "Selesai", "Dibatalkan"].includes(o.status)) return "Sesudah Dikirim hanya lewat proses retur (BR-18)."
        if (!alasan.trim()) return "Alasan pembatalan wajib."
        if (!may("Batalkan order", "S")) { if (o.batalDiajukan) return "Pengajuan pembatalan sudah ada."; o.batalDiajukan = { oleh: who(), alasan: alasan.trim() }; requested = true; notify(s, "N-08", `Pembatalan ${id} menunggu persetujuan`, "amber", "Aplikasi", ["Supervisor", "Manajer"]); return }
        if (o.batalDiajukan?.oleh === who()) return "Pengaju tidak boleh menyetujui pengajuannya sendiri (BR-12)."
        releaseOrderStock(s, o); o.status = "Dibatalkan"; o.batalDiajukan = undefined; audit(s, `Order ${id}`, "Batalkan", "-", alasan)
      })
      if (r) requested ? ok("Pengajuan pembatalan dikirim ke supervisor") : ok("Order dibatalkan — stok dilepas kembali Tersedia", "Tercatat di kartu stok (BR-18).")
      return r
    },
    rejectCancel(id: string) { return run((s) => { if (!may("Batalkan order", "S")) return "Tidak berwenang."; s.outbound.find((x) => x.id === id)!.batalDiajukan = undefined }, "Pengajuan pembatalan ditolak") },

    /** Packing: scan barang ke kemasan; kemasan tidak bisa ditutup bila ada barang belum di-scan (OUT-07) */
    packItem(oid: string, pkgId: string, sku: string, qty: number) {
      return run((s) => {
        const o = s.outbound.find((x) => x.id === oid)!; const line = o.baris.find((b) => b.sku === sku)
        if (!line) return `SKU ${sku} tidak termasuk order ini.`
        const packed = o.pkgs.flatMap((p) => p.isi).filter((i) => i.sku === sku).reduce((a, i) => a + i.qty, 0)
        const picked = line.alloc.reduce((a, x) => a + x.qty, 0)
        if (packed + qty > picked) return `Melebihi jumlah yang di-pick (${picked}).`
        let pkg = o.pkgs.find((p) => p.id === pkgId)
        if (!pkg) { pkg = { id: `PKG-${o.id.slice(-4)}-${o.pkgs.length + 1}`, isi: [], jenis: "", berat: 0, ditutup: false, dimuat: false }; o.pkgs.push(pkg) }
        if (pkg.ditutup) return "Kemasan sudah ditutup."
        const ex = pkg.isi.find((i) => i.sku === sku); ex ? (ex.qty += qty) : pkg.isi.push({ sku, qty })
      })
    },
    closePackage(oid: string, pkgId: string, jenis: string, berat: number) {
      return run((s) => {
        const o = s.outbound.find((x) => x.id === oid)!; const pkg = o.pkgs.find((p) => p.id === pkgId)
        if (!pkg || !pkg.isi.length) return "Kemasan kosong."
        if (!jenis || !(berat > 0)) return "Pilih jenis kemasan dan isi berat."
        pkg.jenis = jenis; pkg.berat = berat; pkg.ditutup = true
      }, "Kemasan ditutup — label siap dicetak")
    },
    finishPacking(oid: string) {
      return run((s) => {
        const o = s.outbound.find((x) => x.id === oid)!
        if (o.status !== "Sedang packing") return `Order berstatus ${o.status}.`
        const left = o.baris.map((b) => ({ sku: b.sku, sisa: b.alloc.reduce((a, x) => a + x.qty, 0) - o.pkgs.flatMap((p) => p.isi).filter((i) => i.sku === b.sku).reduce((a, i) => a + i.qty, 0) })).filter((x) => x.sisa > 0)
        if (left.length) return `Masih ada barang belum di-scan: ${left.map((x) => `${x.sku} × ${x.sisa}`).join(", ")}.`
        if (o.pkgs.some((p) => !p.ditutup)) return "Ada kemasan yang belum ditutup."
        o.status = "Siap kirim"; o.sj = { no: docNo("SJ", s.outbound.flatMap((x) => (x.sj ? [x.sj.no] : []))), kurir: "", kendaraan: "", resi: "", bukti: "" }
        o.baris.forEach((b) => b.alloc.forEach((a) => { const r = rowOf(s, a.rowId); if (r && r.lokasi !== "S-STG-01") { const dari = r.lokasi; r.lokasi = "S-STG-01"; addTx(s, { jenis: "Staging", sku: r.sku, dari, ke: "S-STG-01", lot: r.lot, qty: r.qty, delta: 0, dok: o.id, serial: r.serial }) } }))
        audit(s, `Order ${oid}`, "Status", "Sedang packing", `Siap kirim (${o.sj.no})`)
      }, "Packing selesai — surat jalan dibuat")
    },
    loadPackage(oid: string, pkgId: string) {
      return run((s) => {
        const o = s.outbound.find((x) => x.id === oid)!; const pkg = o.pkgs.find((p) => p.id === pkgId)
        if (!pkg) return `Kemasan ${pkgId} tidak ada di surat jalan ${o.sj?.no ?? o.id} — jangan dimuat.`
        if (pkg.dimuat) return "Kemasan sudah dimuat."
        pkg.dimuat = true
      }, "Kemasan dimuat ✓")
    },
    ship(oid: string, d: { kurir: string; kendaraan: string; resi: string; bukti: string }) {
      return run((s) => {
        const o = s.outbound.find((x) => x.id === oid)!
        if (o.status !== "Siap kirim") return `Order berstatus ${o.status}, bukan Siap kirim.`
        if (o.pkgs.some((p) => !p.dimuat)) return "Masih ada kemasan yang belum dimuat."
        if (!d.kurir || !d.kendaraan.trim() || !d.bukti) return "Kurir, nomor kendaraan, dan bukti serah terima wajib."
        o.sj = { ...o.sj!, ...d, waktu: nowIso() }
        // stok berkurang sekali, hanya saat Dikirim (OUT-09)
        for (const line of o.baris) { for (const a of line.alloc) { const r = rowOf(s, a.rowId); if (r) { addTx(s, { jenis: "Kirim", sku: r.sku, dari: r.lokasi, ke: "-", lot: r.lot, qty: -r.qty, delta: -r.qty, sebelum: "Dialokasikan", dok: o.sj.no, serial: r.serial }); s.stock.splice(s.stock.indexOf(r), 1) } } line.dikirim = line.teralokasi }
        o.status = "Dikirim"; audit(s, `Order ${oid}`, "Kirim", "Siap kirim", `Dikirim (${o.sj.no})`)
        enqueue(s, "shipment.confirmed", o.id, { event: "shipment.confirmed", order: o.ref, sj: o.sj.no, kurir: d.kurir, resi: d.resi, lines: o.baris.map((b) => ({ sku: b.sku, qty: b.dikirim, lots: b.alloc.map((a) => ({ lot: a.lot, qty: a.qty })) })) }, { jenis: "outbound-selesai", id: o.id })
      }, "Dikirim — stok berkurang (sekali saja)", "Konfirmasi ke ERP diantrekan (shipment.confirmed).")
    },

    /* --- Cycle count (FR-CC) --- */
    createCount(d: { lingkup: string; lokasi: string[]; jenis: string; jadwal: string; petugas: string }) {
      let id = ""
      const r = run((s) => { id = shortDoc("CC", s.counts.map((c) => c.id)); s.counts.unshift({ id, lingkup: d.lingkup, lokasi: d.lokasi, jenis: d.jenis, jadwal: d.jadwal, status: "Menunggu", petugas: d.petugas || "-", lines: [] }); newTask(s, { tipe: "Hitung", ref: id, dari: d.lokasi[0] ?? "-", ke: "-", sku: "-", qty: 0, petugas: d.petugas || "-", status: d.petugas && d.petugas !== "-" ? "Ditugaskan" : "Menunggu", catatan: d.lingkup }); audit(s, `Hitung ${id}`, "Buat", "-", d.lingkup) })
      if (r) ok(`${id} dibuat`, "Lokasi terkunci saat penghitungan dimulai (BR-19).")
      return r
    },
    startCount(id: string) {
      return run((s) => {
        const c = s.counts.find((x) => x.id === id)!
        if (!["Menunggu", "Menunggu hitung ulang"].includes(c.status)) return undefined
        if (c.status === "Menunggu hitung ulang" && firstName(who()) === c.petugas) return "Hitung ulang harus oleh petugas lain (FR-CC-04)."
        if (c.status === "Menunggu") {
          c.petugas = c.petugas === "-" ? firstName(who()) : c.petugas
          const rows = s.stock.filter((r) => c.lokasi.includes(r.lokasi) && r.status !== "Kedaluwarsa")
          const m = new Map<string, T.CountLine>(); rows.forEach((r) => { const k = `${r.sku}|${r.lot}`; const l = m.get(k) ?? { sku: r.sku, lot: r.lot, sistem: 0 }; l.sistem += r.qty; m.set(k, l) })
          if (!c.lines.length) c.lines = [...m.values()]
          c.status = "Berjalan"; lockLocs(s, c.lokasi, `Sedang dihitung (${id})`)
        } else { c.petugas2 = firstName(who()); lockLocs(s, c.lokasi, `Sedang dihitung ulang (${id})`) }
        s.tasks.filter((t) => t.tipe === "Hitung" && t.ref === id).forEach((t) => { t.status = "Berjalan"; t.petugas = firstName(who()); t.mulai ||= nowIso() })
      }, "Hitung dimulai — lokasi terkunci dari transaksi lain")
    },
    /** Kirim hasil hitung buta. Selisih di atas ambang → hitung ulang petugas lain (BR-19) */
    submitCount(id: string, hasil: Record<string, number>) {
      let next = ""
      const r = run((s) => {
        const c = s.counts.find((x) => x.id === id)!; const recount = c.status === "Menunggu hitung ulang"
        c.lines.forEach((l) => { const v = hasil[`${l.sku}|${l.lot}`]; if (v !== undefined) (recount ? (l.hitung2 = v) : (l.hitung = v)) })
        if (c.lines.some((l) => (recount ? l.hitung2 : l.hitung) === undefined)) return "Isi jumlah semua baris."
        const over = (l: T.CountLine) => { const d = Math.abs((l.hitung ?? 0) - l.sistem); return d > s.settings.recountUnit || (l.sistem > 0 && (d / l.sistem) * 100 > s.settings.recountPct) }
        if (!recount && c.lines.some(over)) { c.status = "Menunggu hitung ulang"; next = "Selisih di atas ambang — hitung ulang oleh petugas lain."; s.tasks.filter((t) => t.tipe === "Hitung" && t.ref === id).forEach((t) => { t.status = "Menunggu"; t.petugas = "-"; t.catatan = `Hitung ulang oleh petugas selain ${c.petugas}` }); notify(s, "N-11", `Selisih cycle count ${id} di atas ambang`, "amber", "Aplikasi", ["Supervisor"]); return }
        const final = (l: T.CountLine) => (recount ? l.hitung2! : l.hitung!)
        lockLocs(s, c.lokasi)
        if (c.lines.every((l) => final(l) === l.sistem)) { c.status = "Selesai"; next = "Tidak ada selisih — selesai." }
        else { c.status = "Menunggu persetujuan"; next = "Selisih menunggu persetujuan supervisor." }
        s.tasks.filter((t) => t.tipe === "Hitung" && t.ref === id).forEach((t) => { t.status = "Selesai"; t.selesai = nowIso() })
      })
      if (r) toast.info(next)
      return r
    },
    approveCount(id: string) {
      return run((s) => {
        if (!may("Setujui selisih cycle count", "S")) return "Hanya Supervisor/Manajer yang dapat menyetujui selisih."
        const c = s.counts.find((x) => x.id === id)!
        if (firstName(who()) === c.petugas) return "Pemisahan tugas (BR-12): petugas hitung tidak boleh menyetujui."
        for (const l of c.lines) {
          const hasilAkhir = l.hitung2 ?? l.hitung!; const sel = hasilAkhir - l.sistem; if (!sel) continue
          const row = s.stock.filter((r) => r.sku === l.sku && r.lot === l.lot && c.lokasi.includes(r.lokasi) && r.status === "Tersedia").sort((a, b) => b.qty - a.qty)[0]
          const ex = s.adjustments.find((a) => a.ref === id && a.sku === l.sku && a.status === "Menunggu persetujuan")
          if (ex) { applyAdjustment(s, ex, who()); continue }
          if (!row) continue
          const adj: T.Adjustment = { id: docNo("ADJ", s.adjustments.map((a) => a.id)), sku: l.sku, lokasi: row.lokasi, lot: l.lot, sebelum: l.sistem, sesudah: hasilAkhir, selisih: sel, alasan: `Selisih cycle count ${id}`, pengaju: c.petugas, status: "Menunggu persetujuan", level: "Supervisor", ref: id, rowId: row.id, waktu: nowIso() }
          s.adjustments.unshift(adj); applyAdjustment(s, adj, who())
        }
        c.status = "Selesai"; audit(s, `Hitung ${id}`, "Setujui selisih", "Menunggu persetujuan", "Selesai")
      }, "Selisih disetujui — penyesuaian stok dibuat dengan referensi tugas hitung")
    },

    /* --- Retur (FR-RET) --- */
    createRma(d: { ref: string; sku: string; qty: number; alasan: string }) {
      let id = ""
      const r = run((s) => { const o = s.outbound.find((x) => x.id === d.ref)!; id = shortDoc("RMA", s.returns.map((x) => x.id)); s.returns.unshift({ id, ref: d.ref, pelanggan: o.pelanggan, sku: d.sku, qty: d.qty, alasan: d.alasan, status: "Menunggu", keputusan: "-" }); audit(s, `RMA ${id}`, "Buat", "-", `${d.sku} × ${d.qty}`) })
      if (r) ok(`${id} dibuat`, "Barang masuk karantina sampai diperiksa (BR-21).")
      return r
    },
    receiveRma(id: string, kondisi: string) {
      return run((s) => {
        const m = s.returns.find((x) => x.id === id)!; if (m.status !== "Menunggu") return "RMA sudah diterima."
        const r: T.StockRow = { id: nid(s, "s"), sku: m.sku, lokasi: "RT-01", lot: "-", qty: m.qty, status: "Karantina", ref: id, tgl: TODAY }
        s.stock.push(r); m.rowId = r.id; m.status = "Karantina"; m.kondisi = kondisi; m.keputusan = "Menunggu pemeriksaan"
        addTx(s, { jenis: "Retur", sku: m.sku, dari: "-", ke: "RT-01", lot: "-", qty: m.qty, delta: m.qty, sesudah: "Karantina", dok: id, alasan: kondisi })
      }, "Retur diterima — Karantina sampai lulus pemeriksaan (BR-21)")
    },
    decideRma(id: string, keputusan: "Kembali ke stok" | "Rusak" | "Kembalikan ke supplier") {
      return run((s) => {
        const m = s.returns.find((x) => x.id === id)!; const r = rowOf(s, m.rowId); if (!r) return "Terima fisik retur dulu."
        if (keputusan === "Kembali ke stok") { r.status = "Dalam proses"; const sg = suggestPutaway(s.stock, s.locations, itemOf(s, r.sku), r.lot, r.qty); newTask(s, { tipe: "Putaway", ref: id, dari: "RT-01", ke: sg.kode, sku: r.sku, lot: r.lot, qty: r.qty, rowId: r.id }) }
        else if (keputusan === "Rusak") { r.status = "Rusak"; r.lokasi = "DMG-01" }
        else { addTx(s, { jenis: "Retur ke supplier", sku: r.sku, dari: r.lokasi, ke: "-", lot: r.lot, qty: -r.qty, delta: -r.qty, dok: id }); s.stock.splice(s.stock.indexOf(r), 1) }
        m.keputusan = keputusan; m.status = "Selesai"; audit(s, `RMA ${id}`, "Keputusan", "Karantina", keputusan)
      }, "Keputusan retur dicatat")
    },

    /* --- Integrasi (FR-SYS-05, BR-22) --- */
    setCf(online: boolean) { set((s) => { s.cfOnline = online }); if (online) get().msgs.some((m) => m.arah === "Keluar" && m.status !== "Berhasil") && ok("CargoFlash kembali online — klik “Proses antrean” untuk mengirim pesan tertunda"); else toast.warning("CargoFlash disimulasikan offline — pesan keluar akan antre") },
    tickIntegration() {
      let n = 0, f = 0
      set((s) => {
        for (const m of s.msgs) {
          if (m.arah !== "Keluar" || m.status !== "Mencoba ulang") continue
          if (s.cfOnline) { m.status = "Berhasil"; m.percobaan++; m.pesan = "200 OK — Idempotency-Key sama, diproses sekali (BR-22)"; applyEfek(s, m.efek); n++ }
          else { m.percobaan++; m.pesan = "503 Service Unavailable — CargoFlash tidak dapat dihubungi"; if (m.percobaan >= 5) { m.status = "Gagal"; f++; notify(s, "N-12", `Pesan ${m.endpoint} ${m.ref} gagal setelah 5 percobaan`, "red", "Aplikasi, email", ["Admin sistem / IT"]) } }
        }
      })
      n ? ok(`${n} pesan terkirim ulang`) : f ? toast.error(`${f} pesan gagal setelah 5 percobaan (N-12)`) : toast.info("Tidak ada pesan antre atau ERP masih offline")
    },
    resend(id: string) {
      return run((s) => {
        if (!may("Log integrasi dan kirim ulang", "T")) return "Hanya Admin sistem / IT yang dapat mengirim ulang."
        const m = s.msgs.find((x) => x.id === id)!
        if (m.status === "Berhasil") return "Diabaikan: pesan dengan ID sama sudah diproses (BR-22)."
        if (!s.cfOnline) { m.percobaan++; m.pesan = "503 — CargoFlash masih offline"; return "CargoFlash masih offline — pesan tetap antre." }
        m.status = "Berhasil"; m.percobaan++; m.pesan = "200 OK — dikirim ulang manual, tidak ganda (BR-22)"; applyEfek(s, m.efek); audit(s, `Pesan ${id}`, "Kirim ulang manual")
      }, "Pesan dikirim ulang")
    },
    /** Simulasi AWB baru dari CargoFlash (tarik data): valid → AWB Menunggu; tidak valid → 404 */
    receiveFromCargoFlash(valid: boolean) {
      let msg = ""
      run((s) => {
        const id = `MSG-${num(s.msgs.map((m) => m.id)) + 1}`
        const serial = 9100000 + s.awbs.length
        const no = awbNo(serial)
        const base = { id, arah: "Masuk" as const, endpoint: "GET /v1/awb/{no}", ref: no, waktu: nowIso(), key: crypto.randomUUID() }
        if (!valid) { s.msgs.unshift({ ...base, payload: JSON.stringify({ awb: no }, null, 2), status: "Gagal", percobaan: 1, pesan: `404 Not Found — AWB ${no} tidak ditemukan di CargoFlash` }); msg = "Ditolak: AWB tidak ditemukan (404)"; return }
        const f = s.flights.find((x) => x.asal === "CGK" && x.status === "Terjadwal")!
        const a: Awb = { no, asal: f.asal, tujuan: f.tujuan, flight: f.kode, komoditas: "GEN", agen: "PT Cargo Prima", konsignee: "PT Penerima Demo", koliTotal: 5, beratDeklarasi: 50, status: "Menunggu", dokumen: [], pieces: [] }
        s.awbs.unshift(a)
        s.msgs.unshift({ ...base, payload: JSON.stringify(a, null, 2), status: "Berhasil", percobaan: 1, pesan: "200 OK" })
        notify(s, "N-01", `AWB baru dari CargoFlash: ${no}`, "blue", "Aplikasi", ["Operator", "Supervisor"]); msg = `AWB ${no} masuk berstatus Menunggu`
      })
      toast[msg.startsWith("Ditolak") ? "error" : "success"](msg)
    },
    /* --- Kargo udara: penerimaan per koli (Fitur 1) --- */
    scanPiece(awb: string, pieceId: string, d: { kg: number; p: number; l: number; t: number; foto?: string[]; zona: string }) {
      return run((s) => {
        if (!may("Penerimaan kargo per koli", "T")) return "Peran Anda tidak dapat menerima kargo."
        const a = s.awbs.find((x) => x.no === awb); if (!a) return "AWB tidak ditemukan."
        if (["Ditolak", "Dirilis", "Diterima"].includes(a.status)) return `AWB sudah berstatus ${a.status}.`
        if (!pieceId.startsWith(awb)) return `Koli ${pieceId} bukan milik AWB ${awb}.`
        if (a.pieces.some((x) => x.id === pieceId)) return `Koli ${pieceId} sudah dipindai.`
        if (a.pieces.length >= a.koliTotal) return `Semua ${a.koliTotal} koli sudah dipindai.`
        if (!(d.kg > 0)) return "Berat koli wajib diisi."
        a.pieces.push({ id: pieceId, awb, kg: d.kg, p: d.p, l: d.l, t: d.t, foto: d.foto ?? [], zona: d.zona, waktu: nowIso() })
        a.status = "Diterima sebagian"; if (!a.diterimaPada) a.diterimaPada = nowIso()
        audit(s, `AWB ${awb}`, "Scan koli", `${a.pieces.length - 1}/${a.koliTotal}`, `${a.pieces.length}/${a.koliTotal} · ${pieceId} · ${d.kg} kg @${d.zona}`)
      }, `Koli ${pieceId} dipindai`)
    },
    toggleChecklist(awb: string, item: string) {
      set((s) => { const a = s.awbs.find((x) => x.no === awb); if (!a) return; a.dokumen = a.dokumen.includes(item) ? a.dokumen.filter((x) => x !== item) : [...a.dokumen, item] })
    },
    finishAcceptance(awb: string) {
      return run((s) => {
        if (!may("Penerimaan kargo per koli", "T")) return "Peran Anda tidak dapat menerima kargo."
        const a = s.awbs.find((x) => x.no === awb)!
        if (a.pieces.length < a.koliTotal) return `Kurang ${a.koliTotal - a.pieces.length} koli (${a.pieces.length}/${a.koliTotal}) — lengkapi atau catat kejadian kekurangan.`
        const miss = commodityDocs(a.komoditas).filter((d) => !a.dokumen.includes(d))
        if (miss.length) return `Dokumen wajib belum lengkap: ${miss.join(", ")}.`
        const w = weightDelta(a.beratDeklarasi, a.pieces, s.settings.divisorVol)
        a.status = "Diterima"
        audit(s, `AWB ${awb}`, "Selesai diterima", "Diterima sebagian", `Diterima (${a.pieces.length} koli, tertagih ${w.chargeableKg} kg)`)
        push(s, cf.acceptance({ awb, pieces: a.pieces.length, kg: w.actualKg, chargeableKg: w.chargeableKg }))
      }, "Penerimaan selesai — dikirim ke CargoFlash")
    },
    rejectAwb(awb: string, alasan: string) {
      return run((s) => {
        if (!may("Penerimaan kargo per koli", "T")) return "Peran Anda tidak dapat menolak kargo."
        if (!alasan.trim()) return "Alasan penolakan wajib diisi."
        const a = s.awbs.find((x) => x.no === awb)!
        audit(s, `AWB ${awb}`, "Tolak dan kembalikan", a.status, alasan); a.status = "Ditolak"; a.tolak = { alasan }
      }, "AWB ditolak — kargo dikembalikan ke pengirim")
    },
    /* --- Kargo udara: selisih berat (Fitur 2) --- */
    sendWeightDelta(awb: string) {
      return run((s) => {
        if (!may("Kirim selisih berat ke CargoFlash", "T")) return "Peran Anda tidak dapat mengirim selisih berat."
        const a = s.awbs.find((x) => x.no === awb)!
        if (a.selisihTerkirim !== undefined) return `Selisih AWB ${awb} sudah dikirim (${a.selisihTerkirim} kg).`
        const w = weightDelta(a.beratDeklarasi, a.pieces, s.settings.divisorVol)
        if (w.missingDims) return "Dimensi koli belum lengkap — lengkapi dulu sebelum mengirim selisih."
        if (w.deltaKg <= 0) return "Tidak ada selisih berat yang perlu dikirim."
        a.selisihTerkirim = w.deltaKg
        audit(s, `AWB ${awb}`, "Kirim selisih berat", `${a.beratDeklarasi} kg`, `${w.chargeableKg} kg (+${w.deltaKg})`)
        push(s, cf.weightDelta({ awb, deltaKg: w.deltaKg }))
      }, "Selisih berat dikirim ke CargoFlash CRA")
    },
    /* --- Kargo udara: serah terima (Fitur 4) --- */
    releaseAwb(awb: string, d: { penerima: string; idDok: string; dokumen: string[]; ttd: boolean }) {
      return run((s) => {
        if (!may("Serah terima dan pengeluaran kargo", "T")) return "Peran Anda tidak dapat melakukan serah terima."
        const a = s.awbs.find((x) => x.no === awb)!
        if (a.status !== "Tiba") return `AWB berstatus ${a.status} — hanya kargo yang sudah tiba yang dapat dirilis.`
        const hold = s.exceptions.filter((e) => e.awb === awb && e.hold && e.status !== "Selesai").length
        const why = releaseBlockers({ piecesAccepted: a.pieces.length, piecesTotal: a.koliTotal, holdExceptions: hold, docsHave: d.dokumen, docsNeed: RELEASE_DOCS })
        if (!d.penerima.trim()) why.push("Nama penerima wajib diisi")
        if (!d.idDok.trim()) why.push("Nomor identitas penerima wajib diisi")
        if (!d.ttd) why.push("Tanda tangan penerima belum ada")
        if (why.length) return `Serah terima ditahan: ${why.join("; ")}.`
        const hours = Math.max(0, (Date.parse(nowIso()) - Date.parse(a.diterimaPada ?? nowIso())) / 3600000)
        const kg = a.pieces.reduce((n, p) => n + p.kg, 0)
        const biayaSimpan = storageCharge(hours, s.settings.freeJam, s.settings.tarifSimpanKgHari, kg)
        a.status = "Dirilis"; a.rilis = { oleh: who(), waktu: nowIso(), penerima: d.penerima.trim(), idDok: d.idDok.trim(), dokumen: d.dokumen, ttd: d.ttd, biayaSimpan }
        audit(s, `AWB ${awb}`, "Serah terima", "Tiba", `Dirilis ke ${d.penerima.trim()} (ID ${d.idDok.trim()}), biaya simpan Rp ${biayaSimpan}`)
        push(s, cf.release({ awb, penerima: d.penerima.trim(), biayaSimpan }))
      }, "Kargo dirilis — serah terima tercatat dan dikirim ke CargoFlash")
    },
    /* --- Kargo udara: kejadian dan kerusakan (Fitur 5) --- */
    openException(d: Omit<CargoException, "id" | "status" | "dibuka" | "oleh">) {
      let id = ""
      const done = run((s) => {
        if (!may("Catat dan tutup kejadian kargo", "T")) return "Peran Anda tidak dapat mencatat kejadian."
        if (!s.awbs.some((a) => a.no === d.awb)) return "AWB tidak ditemukan."
        if (!d.sebab.trim()) return "Penyebab wajib diisi."
        if (!d.foto.length) return "Minimal satu foto bukti wajib dilampirkan."
        id = shortNo("EXC", s.exceptions.map((e) => e.id))
        s.exceptions.unshift({ ...d, id, status: "Terbuka", dibuka: nowIso(), oleh: who() })
        audit(s, `AWB ${d.awb}`, "Kejadian dibuka", "-", `${id} · ${d.jenis}${d.hold ? " · menahan kargo" : ""}`)
        push(s, cf.exception({ id, awb: d.awb, jenis: d.jenis }))
      }, "Kejadian dicatat")
      return done ? id : ""
    },
    closeException(id: string, tindakan: string) {
      return run((s) => {
        if (!may("Catat dan tutup kejadian kargo", "T")) return "Peran Anda tidak dapat menutup kejadian."
        if (!tindakan.trim()) return "Tindakan penyelesaian wajib diisi."
        const e = s.exceptions.find((x) => x.id === id)!
        audit(s, `AWB ${e.awb}`, "Kejadian ditutup", e.status, `${id}: ${tindakan}`); e.status = "Selesai"; e.tindakan = tindakan; e.hold = false
      }, "Kejadian ditutup")
    },
    /** Naikkan kejadian yang melewati SLA menjadi Eskalasi dan kirim notifikasi; mengembalikan jumlahnya */
    escalateOverdue() {
      let n = 0
      set((s) => {
        const now = Date.parse(nowIso())
        for (const e of s.exceptions) {
          if (e.status !== "Terbuka" || now - Date.parse(e.dibuka) <= e.slaJam * 3600000) continue
          e.status = "Eskalasi"; n++
          audit(s, `AWB ${e.awb}`, "Kejadian dieskalasi", "Terbuka", `${e.id} melewati SLA ${e.slaJam} jam`)
          notify(s, `N-${e.id}`, `Kejadian ${e.id} (${e.jenis}, AWB ${e.awb}) melewati SLA ${e.slaJam} jam`, "red", "Aplikasi", ["Supervisor", "Manajer"])
        }
      })
      return n
    },
    markNotifsRead() { set((s) => { s.notifs.forEach((n) => (n.baca = true)) }) },
  }
}

/* ---------- logika bersama ---------- */
function postReceipt(s: State, d: T.Inbound, r: T.Receipt) {
  for (const l of r.lines) {
    const it = itemOf(s, l.sku)
    const lokasi = r.qc === "Lulus" ? "R-DOCK-01" : r.qc === "Karantina" ? "QC-01" : "DMG-01"
    const status: T.StockStatus = r.qc === "Lulus" ? "Dalam proses" : r.qc === "Karantina" ? "Karantina" : "Rusak"
    const row: T.StockRow = { id: nid(s, "s"), sku: l.sku, lokasi, lot: l.lot, prod: l.prod, exp: l.exp, serial: l.serial, qty: l.qty, status, ref: d.id, lpn: sscc(s.seq), tgl: TODAY }
    s.stock.push(row); l.rowId = row.id; l.lpn = row.lpn
    const b = d.baris.find((x) => x.sku === l.sku); if (b) b.diterima += l.qty
    addTx(s, { jenis: "Terima", sku: l.sku, dari: "-", ke: lokasi, lot: l.lot, qty: l.qty, delta: l.qty, sesudah: status, dok: r.id, serial: l.serial, user: r.user })
    if (r.qc === "Lulus") { const sg = suggestPutaway(s.stock, s.locations, it, l.lot, l.qty); newTask(s, { tipe: "Putaway", ref: d.id, dari: lokasi, ke: sg.kode, sku: l.sku, lot: l.lot, qty: l.qty, rowId: row.id, catatan: sg.alasan, urutan: 1 }) }
  }
  r.status = "Diposting"; audit(s, `GRN ${r.id}`, "Terima", "-", r.lines.map((l) => `${l.qty} ${l.sku}`).join("; "))
}
function applyAdjustment(s: State, a: T.Adjustment, approver = who()) {
  const row = rowOf(s, a.rowId)
  if (!row) { a.status = "Ditolak"; return }
  if (row.qty + a.selisih < 0) { toast.error("Stok tidak boleh negatif (BR-01)"); return }
  row.qty += a.selisih
  addTx(s, { jenis: "Penyesuaian", sku: a.sku, dari: a.lokasi, ke: a.lokasi, lot: a.lot, qty: a.selisih, delta: a.selisih, dok: a.id, alasan: a.alasan })
  if (row.qty === 0) s.stock.splice(s.stock.indexOf(row), 1)
  a.status = "Disetujui"; audit(s, `Penyesuaian ${a.id}`, "Setujui", `${a.sebelum}`, `${a.sesudah} (oleh ${approver})`)
  enqueue(s, "stock.adjusted", a.id, { event: "stock.adjusted", sku: a.sku, lokasi: a.lokasi, sebelum: a.sebelum, sesudah: a.sesudah, alasan: a.alasan, penyetuju: approver })
}
function releaseOrderStock(s: State, o: T.Outbound) {
  for (const line of o.baris) for (const a of line.alloc) { const r = rowOf(s, a.rowId); if (r && r.status === "Dialokasikan") { r.status = "Tersedia"; r.ref = undefined; addTx(s, { jenis: "Pelepasan alokasi", sku: r.sku, dari: r.lokasi, ke: r.lokasi, lot: r.lot, qty: r.qty, delta: 0, sebelum: "Dialokasikan", sesudah: "Tersedia", dok: o.id, alasan: "Order dibatalkan" }) } ; line.alloc = []; line.teralokasi = 0 }
  s.tasks.filter((t) => t.ref === o.id && !["Selesai", "Dibatalkan"].includes(t.status)).forEach((t) => (t.status = "Dibatalkan"))
}

export const useWms = create<State & Actions>()(
  persist(
    immer((set, get) => ({ ...initial(), ...actions((f) => set(f), get as () => State) })),
    { name: "wms-data-v2", storage: createJSONStorage(() => localStorage), skipHydration: true, partialize: (s) => Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== "function")) as never },
  ),
)
