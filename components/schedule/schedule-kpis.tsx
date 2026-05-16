"use client"

import { CalendarDays, CalendarRange, CheckCircle2, Clock, Loader2 } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

type ScheduleKpisProps = {
  todayCount: number
  weekCount: number
  inProgressCount: number
  doneCount: number
  delayedCount: number
  loading?: boolean
}

export function ScheduleKpis({
  todayCount,
  weekCount,
  inProgressCount,
  doneCount,
  delayedCount,
  loading,
}: ScheduleKpisProps) {
  const items = [
    { label: "\uC624\uB298 \uC77C\uC815", value: todayCount, icon: CalendarDays },
    { label: "\uC774\uBC88 \uC8FC", value: weekCount, icon: CalendarRange },
    { label: "\uC9C4\uD589\uC911", value: inProgressCount, icon: Loader2 },
    { label: "\uC644\uB8CC", value: doneCount, icon: CheckCircle2 },
    { label: "\uC9C0\uC5F0", value: delayedCount, icon: Clock },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {items.map(({ label, value, icon: Icon }) => (
        <Card key={label} size="sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">{label}</CardTitle>
            <Icon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <p className="text-2xl font-semibold tabular-nums">{value}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
