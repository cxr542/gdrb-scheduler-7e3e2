"use client"

import { differenceInCalendarDays, format, parseISO } from "date-fns"
import { ko } from "date-fns/locale"

import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { statusBadgeVariant, statusDotClass } from "@/lib/schedule/colors"
import type { ScheduleEvent } from "@/lib/schedule/types"

type TimelineViewProps = {
  events: ScheduleEvent[]
  rangeStart: Date
  rangeEnd: Date
  onSelectEvent: (event: ScheduleEvent) => void
}

export function TimelineView({ events, rangeStart, rangeEnd, onSelectEvent }: TimelineViewProps) {
  const totalDays = Math.max(1, differenceInCalendarDays(rangeEnd, rangeStart) + 1)

  if (events.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
        {"\uC774 \uAE30\uAC04\uC5D0 \uC77C\uC815\uC774 \uC5C6\uC2B5\uB2C8\uB2E4."}
      </div>
    )
  }

  return (
    <ScrollArea className="h-[min(70vh,640px)] pr-3">
      <div className="space-y-3">
        {events.map((event) => {
          const start = parseISO(event.start)
          const end = event.end ? parseISO(event.end) : start
          const offsetDays = Math.max(0, differenceInCalendarDays(start, rangeStart))
          const spanDays = Math.max(1, differenceInCalendarDays(end, start) + 1)
          const leftPercent = (offsetDays / totalDays) * 100
          const widthPercent = Math.min(100 - leftPercent, (spanDays / totalDays) * 100)

          return (
            <div
              key={event.id}
              className="grid grid-cols-[7rem_1fr] items-center gap-3 rounded-lg border bg-card p-3 sm:grid-cols-[9rem_1fr]"
            >
              <div className="text-xs text-muted-foreground">
                <p className="font-medium text-foreground">
                  {format(start, "M/d", { locale: ko })}
                </p>
                {spanDays > 1 && <p>{"\u2192 "}{format(end, "M/d", { locale: ko })}</p>}
              </div>

              <button
                type="button"
                onClick={() => onSelectEvent(event)}
                className="relative h-10 w-full text-left"
              >
                <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted" />
                <div
                  className={cn(
                    "absolute top-1/2 flex h-8 -translate-y-1/2 items-center gap-2 overflow-hidden rounded-md border border-primary/30 bg-primary/15 px-2 text-xs transition-colors hover:bg-primary/25"
                  )}
                  style={{ left: `${leftPercent}%`, width: `${Math.max(widthPercent, 8)}%` }}
                >
                  <span className={cn("size-2 shrink-0 rounded-full", statusDotClass(event.status))} />
                  <span className="truncate font-medium">{event.title}</span>
                </div>
              </button>

              <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:col-start-2">
                {event.status && (
                  <Badge variant={statusBadgeVariant(event.status)}>{event.status}</Badge>
                )}
                {event.owner && <Badge variant="outline">{event.owner}</Badge>}
              </div>
            </div>
          )
        })}
      </div>
    </ScrollArea>
  )
}
