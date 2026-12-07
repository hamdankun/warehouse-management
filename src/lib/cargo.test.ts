import test from "node:test"
import assert from "node:assert/strict"
import { awbNo, chargeableKg, pieceIdOk, cutoffState, commodityDocs, releaseBlockers, storageCharge, volumetricKg, weightDelta } from "./cargo.ts"

const MIN = 60_000
const HOUR = 60 * MIN

test("chargeableKg uses volumetric weight when larger", () => {
  assert.equal(chargeableKg([{ kg: 100, p: 120, l: 100, t: 80 }]), 160)
})
test("chargeableKg uses actual weight when larger", () => {
  assert.equal(chargeableKg([{ kg: 10, p: 30, l: 30, t: 30 }]), 10)
})
test("chargeableKg rounds up to the next 0.5 kg", () => {
  assert.equal(chargeableKg([{ kg: 10.2, p: 10, l: 10, t: 10 }]), 10.5)
})
test("volumetricKg ignores pieces with a missing dimension", () => {
  assert.equal(volumetricKg([{ kg: 5, p: 0, l: 10, t: 10 }]), 0)
})
test("weightDelta reports the gap against declared weight", () => {
  const r = weightDelta(100, [{ kg: 100, p: 120, l: 100, t: 80 }])
  assert.equal(r.deltaKg, 60)
  assert.equal(r.missingDims, false)
})
test("weightDelta flags missing dimensions without NaN", () => {
  const r = weightDelta(10, [{ kg: 12, p: 0, l: 10, t: 10 }])
  assert.equal(r.missingDims, true)
  assert.ok(Number.isFinite(r.deltaKg) && Number.isFinite(r.volKg))
})

test("cutoffState covers every state", () => {
  const dep = 10 * HOUR, cutoff = 7 * HOUR
  assert.equal(cutoffState(0, cutoff, dep, true), "Siap")
  assert.equal(cutoffState(8 * HOUR, cutoff, dep, false), "Terlewat")
  assert.equal(cutoffState(10 * HOUR, cutoff, dep, true), "Berangkat")
  assert.equal(cutoffState(cutoff - 30 * MIN, cutoff, dep, false, 60), "Berisiko")
  assert.equal(cutoffState(cutoff - 3 * HOUR, cutoff, dep, false, 60), "Aman")
})

test("storageCharge bills started days past free time", () => {
  assert.equal(storageCharge(50, 24, 500, 10), 10000)
  assert.equal(storageCharge(20, 24, 500, 10), 0)
})

test("commodityDocs lists required documents", () => {
  assert.ok(commodityDocs("DGR").includes("Shipper's Declaration"))
  assert.ok(commodityDocs("DGR").includes("MSDS"))
  assert.ok(commodityDocs("AVI").includes("Shipper's Certification for Live Animal"))
  assert.deepEqual(commodityDocs("GEN"), [])
})

test("releaseBlockers lists every reason, and none when satisfied", () => {
  const blocked = releaseBlockers({ piecesAccepted: 9, piecesTotal: 10, holdExceptions: 1, docsHave: [], docsNeed: ["Delivery Order"] })
  assert.equal(blocked.length, 3)
  const clear = releaseBlockers({ piecesAccepted: 10, piecesTotal: 10, holdExceptions: 0, docsHave: ["Delivery Order"], docsNeed: ["Delivery Order"] })
  assert.deepEqual(clear, [])
})

test("awbNo adds the mod-7 check digit", () => {
  assert.equal(awbNo(1234567), "126-12345675")
  assert.equal(awbNo(3456789), "126-34567890")
})

test("cutoffState flags unready cargo on a departed flight as Tertinggal", () => {
  const dep = 10 * HOUR, cutoff = 7 * HOUR
  assert.equal(cutoffState(11 * HOUR, cutoff, dep, false), "Tertinggal")
  assert.equal(cutoffState(11 * HOUR, cutoff, dep, true), "Berangkat")
})

test("a zero or invalid divisor falls back to 6000 instead of Infinity", () => {
  const p = [{ kg: 100, p: 120, l: 100, t: 80 }]
  assert.equal(chargeableKg(p, 0), 160)
  assert.ok(Number.isFinite(weightDelta(100, p, 0).deltaKg))
})

test("pieceIdOk accepts only the exact AWB piece id within the piece count", () => {
  assert.equal(pieceIdOk("126-12345675", "126-12345675-P01", 10), true)
  assert.equal(pieceIdOk("126-12345675", "126-12345675-P10", 10), true)
  assert.equal(pieceIdOk("126-12345675", "126-12345675-P11", 10), false)
  assert.equal(pieceIdOk("126-12345675", "126-12345675-P00", 10), false)
  assert.equal(pieceIdOk("126-12345675", "126-12345675-P01126-12345675-P02", 10), false)
  assert.equal(pieceIdOk("126-12345675", "126-99999999-P01", 10), false)
})
