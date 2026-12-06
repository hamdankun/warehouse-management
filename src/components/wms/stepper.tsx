import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

export function Stepper({ steps, current }: { steps: string[]; current: string }) {
  const idx = steps.indexOf(current)
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={cn("flex size-5 items-center justify-center rounded-full border text-[10px]", i < idx && "border-primary bg-primary text-primary-foreground", i === idx && "border-primary text-primary ring-2 ring-primary/30", i > idx && "text-muted-foreground")}>
            {i < idx ? <Check className="size-3" /> : i + 1}
          </span>
          <span className={cn(i === idx ? "font-medium" : "text-muted-foreground")}>{s}</span>
          {i < steps.length - 1 && <span className="h-px w-4 bg-border" />}
        </li>
      ))}
    </ol>
  )
}
