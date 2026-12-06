"use client"
import { useEffect, useRef } from "react"
import JsBarcode from "jsbarcode"

/** Barcode Code 128 sebagai SVG (FR-DOC-01) */
export function Barcode({ value, height = 44, text = true }: { value: string; height?: number; text?: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => { if (ref.current) try { JsBarcode(ref.current, value, { format: "CODE128", height, displayValue: text, fontSize: 12, margin: 0, width: 1.6 }) } catch {} }, [value, height, text])
  return <svg ref={ref} />
}
