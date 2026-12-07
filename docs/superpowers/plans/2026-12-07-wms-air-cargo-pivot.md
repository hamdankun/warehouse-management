# WMS Air Cargo Pivot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the generic SKU/lot/serial WMS prototype into an airport-to-airport air cargo terminal WMS for Garuda Logistics, centred on the five proposed features and a mocked CargoFlash (nGen) integration.

**Architecture:** Keep the existing Next.js app, zustand+immer store, shadcn UI and Indonesian copy. Add a dependency-free cargo domain module (`src/lib/cargo.ts`, unit-tested), new cargo types/seed/store slices, and a `CargoFlashPort` adapter whose only implementation is a mock. Build one page per feature, rewire navigation, then delete the obsolete SKU/outbound/retur modules.

**Tech Stack:** Next.js 16.5 (App Router, read `node_modules/next/dist/docs/` before writing Next code, per AGENTS.md), React 19, zustand 5 + immer, Tailwind 4, shadcn/base-ui, recharts, sonner, TypeScript. Tests: `node:test` for the pure module only.

**Spec:** `USULAN-FITUR.md` (the five features), plus the CargoFlash/Garuda findings in the project memory notes. The old PRD (`PRD Warehouse Management System (WMS) v2.0 (export).md`) is superseded where it conflicts.

## Global Constraints

- UI copy and domain field names stay in Bahasa Indonesia, matching existing code (`penerimaan`, `kejadian`, `pengeluaran`).
- Garuda AWB prefix is `126` (format `126-12345675`). Airport/flight codes are IATA (`CGK`, `DPS`, `GA 402`).
- Volumetric divisor `6000` cm³/kg, chargeable weight rounded up to the next 0.5 kg. Both live in `Settings`, not hard-coded in components.
- Commodity codes: `GEN`, `DGR`, `PER`, `AVI`, `VAL`, `PIL`, `HUM`. Zones: `Gudang Umum`, `Cool Room`, `Cold Room`, `Strong Room`, `Area DG`, `Area Hewan`, `Staging ULD`.
- Assumptions to replace after the client answers (seed them as configurable settings, never literals in logic): acceptance cut-off `180` min before departure, risk window `60` min, free storage `24` h, storage rate per kg/day.
- No real CargoFlash calls. Every call goes through `CargoFlashPort`; messages are idempotent (`key` per message, resend reuses the key).
- Keep the app building after every task (`npx tsc --noEmit` and `npm run lint` clean) until Task 10 deliberately removes old modules.

## Review Focus

- Piece dimensions missing or zero: volumetric weight must not become `NaN`/`Infinity`; show "dimensi belum diisi" and treat it as 0 kg volumetric. (Task 1, Task 5)
- Cut-off or departure already passed: no negative countdown; status is `Terlewat` / `Berangkat`. (Task 1, Task 6)
- A piece scanned twice, or a piece barcode that belongs to a different AWB: reject with a message, do not change counts. (Task 4)
- Release attempted while the AWB is partly accepted, on exception hold, or missing a required document: blocked with the reasons listed. (Task 1, Task 7)
- CargoFlash offline while pushing, then retried: message queues, UI is not blocked, retry reuses the same idempotency key and never duplicates the effect. (Task 3)
- Stale `localStorage` from the old schema: persist `version` bumped so old data resets instead of crashing. (Task 2)

---

### Task 1: Cargo domain logic (pure, tested)

**Files:**
- Create: `src/lib/cargo.ts` (no imports, so it runs under Node directly)
- Create: `src/lib/cargo.test.ts`
- Modify: `package.json` (add script `"test": "node --test --experimental-strip-types src/lib/cargo.test.ts"`)

**Interfaces:**
- Produces:
  - `type PieceDims = { kg: number; p: number; l: number; t: number }`
  - `volumetricKg(pieces: PieceDims[], divisor?: number): number` (divisor default 6000; a piece with any of p/l/t ≤ 0 counts 0)
  - `chargeableKg(pieces: PieceDims[], divisor?: number): number` (max of actual and volumetric, rounded up to 0.5)
  - `weightDelta(declaredKg: number, pieces: PieceDims[], divisor?: number): { actualKg: number; volKg: number; chargeableKg: number; deltaKg: number; missingDims: boolean }`
  - `cutoffState(nowMs: number, cutoffMs: number, depMs: number, ready: boolean, riskMin?: number): "Berangkat" | "Siap" | "Terlewat" | "Berisiko" | "Aman"`
  - `storageCharge(hoursStored: number, freeHours: number, ratePerKgDay: number, kg: number): number`
  - `commodityDocs(kode: string): string[]` (required documents per commodity)
  - `releaseBlockers(a: { piecesAccepted: number; piecesTotal: number; holdExceptions: number; docsHave: string[]; docsNeed: string[] }): string[]`

- [ ] **Step 1: Write the failing tests** in `src/lib/cargo.test.ts` using `node:test` and `node:assert/strict`, with these cases:
  - `chargeableKg([{kg:100,p:120,l:100,t:80}])` equals `160` (volumetric 120·100·80/6000).
  - `chargeableKg([{kg:10,p:30,l:30,t:30}])` equals `10` (volumetric 4.5 < actual).
  - `chargeableKg([{kg:10.2,p:10,l:10,t:10}])` equals `10.5` (rounds up to 0.5).
  - `weightDelta(100, [{kg:100,p:120,l:100,t:80}])` gives `deltaKg 60`, `missingDims false`; with `p:0` gives `missingDims true` and no `NaN`.
  - `cutoffState`: ready → `"Siap"`; now past cut-off and not ready → `"Terlewat"`; now ≥ departure → `"Berangkat"` (wins over everything); 30 min before cut-off, not ready, riskMin 60 → `"Berisiko"`; 3 h before → `"Aman"`.
  - `storageCharge(50, 24, 500, 10)` equals `10000` (26 h over free → 2 started days × 500 × 10 kg); `storageCharge(20, 24, 500, 10)` equals `0`.
  - `commodityDocs("DGR")` contains `"Shipper's Declaration"` and `"MSDS"`; `commodityDocs("AVI")` contains `"Shipper's Certification for Live Animal"`; `commodityDocs("GEN")` is `[]`.
  - `releaseBlockers` returns three reasons for `{piecesAccepted:9, piecesTotal:10, holdExceptions:1, docsHave:[], docsNeed:["Delivery Order"]}` and `[]` when all satisfied.

- [ ] **Step 2: Run to verify it fails.** Run: `node -v && npm test`. Expected: FAIL (module not found). If Node is older than 22.6, add `vitest` as a dev dependency and change the script to `vitest run` instead; keep the same test file.

- [ ] **Step 3: Implement the functions in `src/lib/cargo.ts`** to the signatures above. Round-up-to-half is `Math.ceil(x * 2) / 2`.

- [ ] **Step 4: Run tests.** Run: `npm test`. Expected: all pass.

- [ ] **Step 5: Commit** `feat: add air cargo domain logic with tests`.

### Task 2: Cargo types, seed data, store slices

**Files:**
- Create: `src/lib/cargo-types.ts`, `src/lib/cargo-seed.ts`
- Modify: `src/lib/types.ts` (extend `Settings`), `src/lib/seed.ts` (seed new settings), `src/lib/store.ts` (state slices, `initial()`, persist `version` bump)

**Interfaces:**
- Produces in `cargo-types.ts`:
  - `Commodity = "GEN"|"DGR"|"PER"|"AVI"|"VAL"|"PIL"|"HUM"`
  - `Piece = { id: string; awb: string; kg: number; p: number; l: number; t: number; foto?: string[]; zona: string; waktu: string }`
  - `Awb = { no: string; asal: string; tujuan: string; flight: string; komoditas: Commodity; agen: string; konsignee: string; koliTotal: number; beratDeklarasi: number; status: "Menunggu" | "Diterima sebagian" | "Diterima" | "Ditolak" | "Dibangun" | "Dimuat" | "Tiba" | "Dirilis"; dokumen: string[]; pieces: Piece[]; checklist: Record<string, boolean>; tolak?: { alasan: string }; tiba?: string; rilis?: Release }`
  - `Flight = { kode: string; asal: string; tujuan: string; berangkat: string; cutoff: string; status: "Terjadwal" | "Berangkat" | "Tertunda" }`
  - `Uld = { no: string; flight: string; awbs: string[]; kg: number }` (data only; build-up UI is out of scope)
  - `CargoException = { id: string; awb: string; piece?: string; jenis: "Rusak" | "Kurang" | "Basah" | "Segel rusak" | "Lainnya"; sebab: string; foto: string[]; status: "Terbuka" | "Eskalasi" | "Selesai"; dibuka: string; slaJam: number; oleh: string; hold: boolean }`
  - `Release = { oleh: string; waktu: string; penerima: string; idDok: string; dokumen: string[]; ttd: boolean; biayaSimpan: number }`
- Extends `State` with `awbs: Awb[]; flights: Flight[]; ulds: Uld[]; exceptions: CargoException[]`. `Settings` gains `divisorVol: number; cutoffMenit: number; riskMenit: number; freeJam: number; tarifSimpanKgHari: number`.
- Seed: at least 8 AWBs across 4 flights (`GA 402 CGK-DPS`, `GA 880 CGK-SIN`, `GA 307 CGK-UPG`, `GA 150 CGK-KNO`) covering every commodity code, at least one AWB with missing pieces, one with a weight mismatch, one overdue, one with an open exception. Time values built from `TODAY`/`nowIso()` in `src/lib/clock.ts`, not literals.

- [ ] **Step 1:** Create `cargo-types.ts` with the types above.
- [ ] **Step 2:** Create `cargo-seed.ts` exporting `seedAwbs`, `seedFlights`, `seedUlds`, `seedExceptions`, using Garuda prefix `126` AWB numbers.
- [ ] **Step 3:** Extend `Settings` and `seedSettings` with the five new fields (values from Global Constraints).
- [ ] **Step 4:** Add the four slices to `State` and `initial()` in `store.ts`, and bump the `persist` options `version` (find the `persist(` call at the bottom of the file) so old data resets.
- [ ] **Step 5: Verify.** Run: `npx tsc --noEmit && npm run lint`. Expected: no errors. Run `npm run dev`, open `/`, confirm it loads after a hard refresh (old localStorage discarded).
- [ ] **Step 6: Commit** `feat: add cargo types, seed data and store slices`.

### Task 3: CargoFlash adapter (mock) and integration log

**Files:**
- Create: `src/lib/cargoflash.ts`
- Modify: `src/lib/store.ts` (`enqueue`, `erpOnline` rename to `cfOnline`, `receiveFromErp`/`resend`/`tickIntegration` routed through the port), `src/lib/types.ts` (`Msg.efek` add `"awb-push"`), `src/app/(app)/integrasi/page.tsx` (copy: "CargoFlash ↔ WMS", toggle "CargoFlash online")

**Interfaces:**
- Produces in `cargoflash.ts`:
  - `type CargoFlashPort = { pullAwb(no: string): Promise<Awb | null>; pullFlights(date: string): Promise<Flight[]>; pushAcceptance(a: { awb: string; pieces: number; kg: number; chargeableKg: number }): Promise<void>; pushWeightDelta(a: { awb: string; deltaKg: number }): Promise<void>; pushRelease(a: { awb: string; penerima: string; biayaSimpan: number }): Promise<void>; pushException(a: { id: string; awb: string; jenis: string }): Promise<void> }`
  - `mockCargoFlash: CargoFlashPort` (reads seed data, resolves immediately), with a comment naming the real API as the future implementation.
  - Endpoint name constants used in the log (`POST /v1/awb/{no}/acceptance`, `POST /v1/awb/{no}/weight-delta`, `POST /v1/awb/{no}/release`, `POST /v1/exceptions`) marked "assumed, replace when CargoFlash docs arrive".

- [ ] **Step 1:** Define `CargoFlashPort` and `mockCargoFlash`.
- [ ] **Step 2:** In `store.ts`, make `enqueue` the single path for every push: when `cfOnline` is false the message is `"Mencoba ulang"` with a stored key; `resend` and `tickIntegration` reuse that key and never apply an effect twice (check `efek` already applied).
- [ ] **Step 3:** Update the integration page copy and toggle; keep the retry table and payload dialog as is.
- [ ] **Step 4: Verify.** `npx tsc --noEmit && npm run lint`. In the browser: `/integrasi`, switch CargoFlash offline, trigger "Proses antrean" and confirm no duplicate rows after resend.
- [ ] **Step 5: Commit** `feat: CargoFlash port with mock and queued, idempotent pushes`.

### Task 4: Feature 1, piece-level acceptance (`/penerimaan`)

**Files:**
- Create: `src/app/(app)/penerimaan/page.tsx`
- Modify: `src/lib/store.ts` (actions), `src/lib/mock.ts` (access matrix rows for the new actions)

**Interfaces:**
- Consumes: `commodityDocs`, `weightDelta` (Task 1); `enqueue` (Task 3).
- Produces store actions: `scanPiece(awb: string, pieceId: string, d: { kg: number; p: number; l: number; t: number; foto?: string[]; zona: string }): boolean`, `toggleChecklist(awb: string, item: string): void`, `finishAcceptance(awb: string): boolean`, `rejectAwb(awb: string, alasan: string): boolean`.

- [ ] **Step 1:** `scanPiece` rejects (toast error, no state change) when `pieceId` is already scanned for that AWB or does not start with the AWB number, or when the count would exceed `koliTotal`. On success the AWB becomes `Diterima sebagian`.
- [ ] **Step 2:** `finishAcceptance` blocks when scanned pieces ≠ `koliTotal` (message shows the shortfall), or when any item in `commodityDocs(komoditas)` is missing from `dokumen`/unchecked. On success status `Diterima`, then `enqueue` the acceptance push.
- [ ] **Step 3:** `rejectAwb` sets status `Ditolak` with reason ("tolak dan kembalikan").
- [ ] **Step 4:** Build the page: AWB list (filter by flight and status) and a detail panel with piece scan form, per-commodity checklist, zone select defaulting by commodity (`PER`→`Cool Room`, `VAL`→`Strong Room`, `DGR`→`Area DG`, `AVI`→`Area Hewan`, else `Gudang Umum`), photo capture via `<input type="file" accept="image/*" capture>` stored as object URLs (prototype only), and accept/reject buttons.
- [ ] **Step 5: Verify.** `npx tsc --noEmit && npm run lint`. Browser: scan 9 of 10 pieces on a seeded AWB, confirm "Selesai" is blocked with "kurang 1 koli"; scan the same piece twice, confirm rejected; complete all, confirm status `Diterima` and an outbound message appears in `/integrasi`.
- [ ] **Step 6: Commit** `feat: piece-level acceptance with commodity checklists`.

### Task 5: Feature 2, weight discrepancy (`/selisih-berat`)

**Files:**
- Create: `src/app/(app)/selisih-berat/page.tsx`
- Modify: `src/lib/store.ts` (`sendWeightDelta(awb: string): boolean`), `src/app/(app)/penerimaan/page.tsx` (inline summary in the detail panel)

**Interfaces:**
- Consumes: `weightDelta` (Task 1), `Settings.divisorVol`.

- [ ] **Step 1:** `sendWeightDelta` computes `weightDelta` from the AWB's pieces and `beratDeklarasi`, refuses when `missingDims` is true or `deltaKg ≤ 0`, otherwise enqueues the weight-delta push and audits it.
- [ ] **Step 2:** Page: table per AWB with declared, actual, volumetric, chargeable, delta (red when positive), a "Dimensi belum diisi" badge, a "Kirim selisih ke CargoFlash" button, and a header tile "Berat tertagih yang berhasil dipulihkan" (sum of sent deltas).
- [ ] **Step 3:** Show the same four numbers in the acceptance detail panel.
- [ ] **Step 4: Verify.** `npx tsc --noEmit && npm run lint`. Browser: the seeded mismatch AWB shows a positive delta and can be sent once; an AWB with a zero dimension shows the badge and cannot be sent.
- [ ] **Step 5: Commit** `feat: chargeable weight discrepancy panel`.

### Task 6: Feature 3, cut-off and dwell board (`/cutoff`, also dashboard)

**Files:**
- Create: `src/app/(app)/cutoff/page.tsx`
- Modify: `src/app/(app)/page.tsx` (dashboard shows the board summary and top at-risk AWBs), `src/lib/clock.ts` only if a "now in ms" helper is missing

**Interfaces:**
- Consumes: `cutoffState`, `storageCharge` (Task 1); `Flight`, `Awb`.

- [ ] **Step 1:** Board: one card per flight with departure, cut-off, countdown (`Terlewat`/`Berangkat` states instead of negative numbers), counts by AWB state, and the list of non-ready AWBs sorted by risk.
- [ ] **Step 2:** Dwell table: hours in warehouse per accepted AWB, free-time remaining from `Settings.freeJam`, and the running storage charge; amber when under 4 h of free time left, red when over.
- [ ] **Step 3:** Replace the old dashboard tiles with: flights at risk, offload candidates, average dwell, revenue recovered (from Task 5).
- [ ] **Step 4: Verify.** `npx tsc --noEmit && npm run lint`. Browser: seeded overdue flight reads `Terlewat`, a departed flight reads `Berangkat`, no negative minutes anywhere.
- [ ] **Step 5: Commit** `feat: flight cut-off and dwell monitor`.

### Task 7: Feature 4, release and handover (`/pengeluaran`)

**Files:**
- Create: `src/app/(app)/pengeluaran/page.tsx`
- Modify: `src/lib/store.ts` (`releaseAwb(awb: string, d: { penerima: string; idDok: string; dokumen: string[]; ttd: boolean }): boolean`)

**Interfaces:**
- Consumes: `releaseBlockers`, `storageCharge` (Task 1); `enqueue` (Task 3).

- [ ] **Step 1:** `releaseAwb` collects `releaseBlockers(...)`; if non-empty it shows all reasons in one error toast and changes nothing. Also requires `penerima`, `idDok` and `ttd`. On success: status `Dirilis`, store `Release` with `biayaSimpan` from `storageCharge`, audit, enqueue the release push.
- [ ] **Step 2:** Page: list of `Tiba`/`Diterima` AWBs ready for collection, a handover form (receiver name, ID number, document checklist, signature checkbox standing in for a signature pad), live storage charge, and a blocked-state panel listing the reasons.
- [ ] **Step 3: Verify.** `npx tsc --noEmit && npm run lint`. Browser: release is blocked for an AWB on exception hold and for one missing a required document, with the reasons shown; a clean AWB releases and appears in `/integrasi`.
- [ ] **Step 4: Commit** `feat: release and handover control`.

### Task 8: Feature 5, exceptions and damage (`/kejadian`)

**Files:**
- Create: `src/app/(app)/kejadian/page.tsx`
- Modify: `src/lib/store.ts` (`openException`, `escalateOverdue`, `closeException`), `src/components/wms/app-shell.tsx` (badge on open exceptions)

**Interfaces:**
- Produces: `openException(d: Omit<CargoException, "id" | "status" | "dibuka" | "oleh">): string` (returns id; requires at least one photo), `closeException(id: string, tindakan: string): boolean`, `escalateOverdue(): number` (marks `Terbuka` exceptions older than `slaJam` as `Eskalasi`, returns count).

- [ ] **Step 1:** `openException` requires a photo and sets `hold` per input; a `hold` exception blocks release (already enforced by Task 7's blockers via `holdExceptions`). Enqueue the exception push.
- [ ] **Step 2:** Page: list with SLA countdown, status badges, create dialog (AWB, optional piece, type, cause, photos, hold toggle), close action, and a "Berkas klaim" dialog that shows the AWB, pieces, photos, timeline from the audit trail, and a print-friendly layout.
- [ ] **Step 3:** Call `escalateOverdue` on page mount and from the existing notification flow, creating a red notification via `notify`.
- [ ] **Step 4: Verify.** `npx tsc --noEmit && npm run lint`. Browser: opening an exception without a photo fails; an exception past its SLA shows `Eskalasi` and a notification; the claim dialog prints cleanly.
- [ ] **Step 5: Commit** `feat: exception and damage management with claim dossier`.

### Task 9: Navigation, roles, mobile page

**Files:**
- Modify: `src/components/wms/app-shell.tsx` (nav groups), `src/lib/mock.ts` (`ROLES` and `accessMatrix`), `src/app/mobile/page.tsx`, `src/app/(app)/notifikasi/page.tsx` copy, `src/app/login/page.tsx` copy if it shows role names

- [ ] **Step 1:** Nav groups: Ringkasan (Dashboard, Laporan), Operasi (Penerimaan, Cut-off penerbangan, Pengeluaran, Kejadian & kerusakan), Kontrol (Selisih berat, Stok kargo), Data & sistem (Master data, Integrasi CargoFlash, Pengguna, Audit). Header name stays `WMS Garuda`.
- [ ] **Step 2:** Roles for an air cargo terminal: Petugas Gudang, Supervisor Terminal, Petugas Release, Petugas Keamanan (RA), Manajer Terminal, Admin Sistem, Auditor. Update `accessMatrix` rows to the new actions (accept, send weight delta, release, open/close exception, view board).
- [ ] **Step 3:** Mobile page becomes the scan acceptance flow (reuse the Task 4 actions), not the pick/pack flow.
- [ ] **Step 4: Verify.** `npx tsc --noEmit && npm run lint`; log in as each role and confirm only permitted pages appear.
- [ ] **Step 5: Commit** `feat: air cargo navigation, roles and mobile scan flow`.

### Task 10: Remove obsolete modules

**Files:**
- Delete: `src/app/(app)/retur/`, `src/app/(app)/inbound/`, `src/app/(app)/outbound/`, `src/app/(app)/tugas/`, `src/app/(app)/penyesuaian/`
- Modify: `src/lib/store.ts`, `src/lib/types.ts`, `src/lib/seed.ts`, `src/lib/domain.ts`, `src/lib/mock.ts`, `src/lib/prd-fr.ts`, `src/app/(app)/master-data/page.tsx`, `src/app/(app)/stok/page.tsx`, `src/app/(app)/cycle-count/page.tsx`, `src/app/(app)/laporan/page.tsx`

- [ ] **Step 1:** Delete the five page folders and their nav entries (already removed in Task 9).
- [ ] **Step 2:** Remove old state, actions and types that nothing references (`items`, `stock`, `tx`, `inbound`, `outbound`, `tasks`, `adjustments`, `returns`, serial/lot helpers, putaway suggestion). Work from `npx tsc --noEmit` errors until clean; do not delete anything the new pages import.
- [ ] **Step 3:** Rework the survivors: Master data → airline, flight, agent/forwarder, SHC list; Stok → "Stok kargo" listing pieces by zone with free-time column; Cycle count → audit of pieces per zone (keep the existing count flow, swap SKU for AWB/piece); Laporan → reports for discrepancy, dwell, exceptions, releases.
- [ ] **Step 4: Verify.** `npx tsc --noEmit && npm run lint && npm run build && npm test`. All pass; click every nav entry in `npm run dev` and confirm no runtime error or empty crash.
- [ ] **Step 5: Commit** `refactor: remove SKU-based modules after air cargo pivot`.

### Task 11: Documentation

**Files:**
- Modify: `README.md` (replace the create-next-app text with a short project description and scripts), `src/app/(app)/panduan/page.tsx`, `src/app/(app)/cakupan/page.tsx` and `src/lib/prd-fr.ts` (map to the five features instead of the old FR list)
- Modify: `PRD Warehouse Management System (WMS) v2.0 (export).md` (add a top addendum: "Pivot ke kargo udara A2A", scope in/out, link to `USULAN-FITUR.md`; do not rewrite the 1,000-line body)

- [ ] **Step 1:** Write the addendum and README, update the guide and coverage pages.
- [ ] **Step 2: Verify.** `npm run build`; open `/panduan` and `/cakupan` in the browser.
- [ ] **Step 3: Commit** `docs: describe air cargo scope and features`.

---

## Self-Review

- **Spec coverage:** Features 1 to 5 map to Tasks 4 to 8; commodity checklists (from the Garuda site) are in Task 4; the CargoFlash integration is Task 3; vocabulary, navigation and removal of SKU modules are Tasks 9 and 10. ULD build-up, transit handling and notifications to agents are deliberately out of scope (phase 2 per the spec).
- **Type consistency:** `Awb`, `Piece`, `CargoException`, `Release`, and the store action names are used identically across Tasks 2 to 8. `weightDelta`/`releaseBlockers` signatures match their call sites.
- **Open risks:** the assumed endpoints and the defaults for cut-off, free time and tariff must be replaced after the client confirms; Task 10 is the riskiest because `store.ts` is large and coupled, so it is last and driven by compiler errors.
