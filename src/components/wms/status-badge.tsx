import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { STATUS_TONE, type Tone } from "@/lib/mock"

const TONES: Record<Tone, string> = {
  gray: "bg-muted text-muted-foreground border-transparent",
  blue: "bg-blue-100 text-blue-800 border-transparent dark:bg-blue-950 dark:text-blue-200",
  green: "bg-emerald-100 text-emerald-800 border-transparent dark:bg-emerald-950 dark:text-emerald-200",
  amber: "bg-amber-100 text-amber-900 border-transparent dark:bg-amber-950 dark:text-amber-200",
  red: "bg-red-100 text-red-800 border-transparent dark:bg-red-950 dark:text-red-200",
  purple: "bg-violet-100 text-violet-800 border-transparent dark:bg-violet-950 dark:text-violet-200",
  teal: "bg-teal-100 text-teal-800 border-transparent dark:bg-teal-950 dark:text-teal-200",
}

export function StatusBadge({ status, tone }: { status: string; tone?: Tone }) {
  return <Badge variant="outline" className={cn("font-medium", TONES[tone ?? STATUS_TONE[status] ?? "gray"])}>{status}</Badge>
}
