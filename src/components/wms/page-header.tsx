import type { ReactNode } from "react"

export function PageHeader({ title, desc, ref_, children }: { title: string; desc?: string; ref_?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {desc && <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{desc}</p>}
        {ref_ && <p className="mt-1 text-xs text-muted-foreground">Rujukan PRD: {ref_}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}
