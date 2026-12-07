"use client"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"
import { toast } from "sonner"
import { nowIso } from "@/lib/clock"
import { readSession } from "@/lib/role"
import { ROLES, accessMatrix } from "@/lib/mock"
import * as seed from "@/lib/seed"
import * as cseed from "@/lib/cargo-seed"
import { RELEASE_DOCS, type Awb, type CargoException, type Flight, type Uld } from "@/lib/cargo-types"
import { awbNo, commodityDocs, pieceIdOk, releaseBlockers, storageCharge, weightDelta } from "@/lib/cargo"
import { cf, type CfMsg } from "@/lib/cargoflash"
import type * as T from "@/lib/types"

export type State = {
  msgs: T.Msg[]; audit: T.Audit[]; notifs: T.Notif[]; users: T.User[]; settings: T.Settings; cfOnline: boolean; seq: number
  awbs: Awb[]; flights: Flight[]; ulds: Uld[]; exceptions: CargoException[]
}
const initial = (): State => ({
  msgs: seed.seedMsgs, audit: seed.seedAudit, notifs: seed.seedNotifs, users: seed.seedUsers, settings: seed.seedSettings, cfOnline: true, seq: 100,
  awbs: cseed.seedAwbs, flights: cseed.seedFlights, ulds: cseed.seedUlds, exceptions: cseed.seedExceptions,
})

/* ---------- util ---------- */
class Fail extends Error {}
const who = () => readSession()?.nama ?? "Sistem"
const myRole = () => readSession()?.role ?? ""
const ok = (m: string, d?: string) => { toast.success(m, d ? { description: d } : undefined); return true }
const no = (m: string, d?: string) => { toast.error(m, d ? { description: d } : undefined); return false }
/** Cek hak akses di store (selain tombol disabled di UI): S=setujui, T=kerjakan */
const may = (aksi: string, kind: "S" | "T") => (accessMatrix.find((r) => r.aksi === aksi)?.v[ROLES.indexOf(myRole() as never)] ?? "-").startsWith(kind)
const num = (ids: string[]) => Math.max(0, ...ids.map((i) => Number(i.split("-").pop()) || 0))
const shortNo = (prefix: string, ids: string[], pad = 4) => `${prefix}-${String(num(ids) + 1).padStart(pad, "0")}`
const diffStr = (a: object, b: object) => { const k = Object.keys(b) as (keyof typeof b)[]; const d = k.filter((x) => JSON.stringify((a as never)[x]) !== JSON.stringify(b[x])); return { sebelum: d.map((x) => `${String(x)}: ${JSON.stringify((a as never)[x])}`).join("; ") || "-", sesudah: d.map((x) => `${String(x)}: ${JSON.stringify(b[x])}`).join("; ") || "-" } }

function audit(s: State, entitas: string, aksi: string, sebelum = "-", sesudah = "-") {
  s.audit.unshift({ waktu: nowIso(), user: who(), perangkat: "Web · Prototype", entitas, aksi, sebelum, sesudah })
}
function notify(s: State, id: string, teks: string, tone: T.Notif["tone"], kanal: string, peran: string[]) {
  s.notifs.unshift({ id, teks, waktu: nowIso(), tone, kanal, peran, baca: false })
}
/** Kirim pesan ke CargoFlash lewat antrean idempoten: offline → "Mencoba ulang" dengan kunci yang sama */
function enqueue(s: State, endpoint: string, ref: string, payload: object) {
  const id = `MSG-${String(num(s.msgs.map((m) => m.id)) + 1)}`
  const online = s.cfOnline
  s.msgs.unshift({ id, arah: "Keluar", endpoint, ref, waktu: nowIso(), status: online ? "Berhasil" : "Mencoba ulang", percobaan: 1, pesan: online ? "200 OK" : "503 Service Unavailable — CargoFlash tidak dapat dihubungi; antre dan dicoba ulang", key: crypto.randomUUID(), payload: JSON.stringify(payload, null, 2) })
}
const push = (s: State, m: CfMsg) => enqueue(s, m.endpoint, m.ref, m.payload)

/** Status AWB yang masih boleh dipindai, dicentang, diselesaikan, atau ditolak */
const OPEN_ACCEPT = ["Menunggu", "Diterima sebagian"]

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
      if ((["divisorVol", "riskMenit", "freeJam", "tarifSimpanKgHari"] as const).some((k) => p[k] !== undefined && !(p[k]! > (k === "divisorVol" ? 0 : -1)))) return no("Nilai parameter tidak valid.", "Pembagi volumetrik harus lebih dari 0; lainnya tidak boleh negatif.")
      return run((s) => { const d = diffStr(s.settings, p); audit(s, "Pengaturan sistem", "Ubah", d.sebelum, d.sesudah); Object.assign(s.settings, p) }, "Pengaturan disimpan — berlaku tanpa restart")
    },

    /* --- Integrasi (FR-SYS-05, BR-22) --- */
    setCf(online: boolean) { set((s) => { s.cfOnline = online }); if (online) get().msgs.some((m) => m.arah === "Keluar" && m.status !== "Berhasil") && ok("CargoFlash kembali online — klik “Proses antrean” untuk mengirim pesan tertunda"); else toast.warning("CargoFlash disimulasikan offline — pesan keluar akan antre") },
    tickIntegration() {
      let n = 0, f = 0
      set((s) => {
        for (const m of s.msgs) {
          if (m.arah !== "Keluar" || m.status !== "Mencoba ulang") continue
          if (s.cfOnline) { m.status = "Berhasil"; m.percobaan++; m.pesan = "200 OK — Idempotency-Key sama, diproses sekali (BR-22)"; n++ }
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
        m.status = "Berhasil"; m.percobaan++; m.pesan = "200 OK — dikirim ulang manual, tidak ganda (BR-22)"; audit(s, `Pesan ${id}`, "Kirim ulang manual")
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
        if (!OPEN_ACCEPT.includes(a.status)) return `AWB sudah berstatus ${a.status}.`
        if (!pieceIdOk(awb, pieceId, a.koliTotal)) return `Nomor koli ${pieceId} tidak sah untuk AWB ${awb} (format ${awb}-P01…P${String(a.koliTotal).padStart(2, "0")}).`
        if (a.pieces.some((x) => x.id === pieceId)) return `Koli ${pieceId} sudah dipindai.`
        if (a.pieces.length >= a.koliTotal) return `Semua ${a.koliTotal} koli sudah dipindai.`
        if (!(d.kg > 0)) return "Berat koli wajib diisi."
        a.pieces.push({ id: pieceId, awb, kg: d.kg, p: d.p, l: d.l, t: d.t, foto: d.foto ?? [], zona: d.zona, waktu: nowIso() })
        a.status = "Diterima sebagian"; if (!a.diterimaPada) a.diterimaPada = nowIso()
        audit(s, `AWB ${awb}`, "Scan koli", `${a.pieces.length - 1}/${a.koliTotal}`, `${a.pieces.length}/${a.koliTotal} · ${pieceId} · ${d.kg} kg @${d.zona}`)
      }, `Koli ${pieceId} dipindai`)
    },
    toggleChecklist(awb: string, item: string) {
      return run((s) => {
        if (!may("Penerimaan kargo per koli", "T")) return "Peran Anda tidak dapat mengubah checklist dokumen."
        const a = s.awbs.find((x) => x.no === awb); if (!a) return "AWB tidak ditemukan."
        if (!OPEN_ACCEPT.includes(a.status)) return `AWB sudah berstatus ${a.status}.`
        const had = a.dokumen.includes(item)
        a.dokumen = had ? a.dokumen.filter((x) => x !== item) : [...a.dokumen, item]
        audit(s, `AWB ${awb}`, "Checklist dokumen", had ? "Ada" : "Belum ada", `${item}: ${had ? "dicabut" : "dicentang"}`)
      })
    },
    finishAcceptance(awb: string) {
      return run((s) => {
        if (!may("Penerimaan kargo per koli", "T")) return "Peran Anda tidak dapat menerima kargo."
        const a = s.awbs.find((x) => x.no === awb)!
        if (!OPEN_ACCEPT.includes(a.status)) return `AWB sudah berstatus ${a.status}.`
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
        if (!OPEN_ACCEPT.includes(a.status)) return `AWB berstatus ${a.status} — hanya AWB yang belum selesai diterima yang dapat ditolak.`
        audit(s, `AWB ${awb}`, "Tolak dan kembalikan", a.status, alasan); a.status = "Ditolak"; a.tolak = { alasan }
      }, "AWB ditolak — kargo dikembalikan ke pengirim")
    },
    /* --- Kargo udara: selisih berat (Fitur 2) --- */
    sendWeightDelta(awb: string) {
      return run((s) => {
        if (!may("Kirim selisih berat ke CargoFlash", "T")) return "Peran Anda tidak dapat mengirim selisih berat."
        const a = s.awbs.find((x) => x.no === awb)!
        if (a.status !== "Diterima") return `AWB berstatus ${a.status} — selesaikan penerimaan dulu agar selisih berat final.`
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
        if (e.status === "Selesai") return `Kejadian ${id} sudah ditutup.`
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

export const useWms = create<State & Actions>()(
  persist(
    immer((set, get) => ({ ...initial(), ...actions((f) => set(f), get as () => State) })),
    { name: "wms-data-v3", storage: createJSONStorage(() => localStorage), skipHydration: true, partialize: (s) => Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== "function")) as never },
  ),
)
