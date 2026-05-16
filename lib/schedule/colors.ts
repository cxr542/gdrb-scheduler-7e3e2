export function statusBadgeVariant(
  status?: string
): "default" | "secondary" | "destructive" | "outline" {
  if (!status) return "outline"
  const s = status.toLowerCase()

  if (s.includes("완료") || s.includes("done") || s.includes("complete")) {
    return "secondary"
  }
  if (s.includes("지연") || s.includes("delay") || s.includes("overdue")) {
    return "destructive"
  }
  if (s.includes("진행") || s.includes("progress") || s.includes("doing")) {
    return "default"
  }

  return "outline"
}

export function statusDotClass(status?: string): string {
  if (!status) return "bg-muted-foreground"
  const s = status.toLowerCase()

  if (s.includes("완료") || s.includes("done")) return "bg-chart-2"
  if (s.includes("지연") || s.includes("delay")) return "bg-destructive"
  if (s.includes("진행") || s.includes("progress")) return "bg-primary"
  if (s.includes("예정") || s.includes("planned")) return "bg-chart-4"

  return "bg-muted-foreground"
}
