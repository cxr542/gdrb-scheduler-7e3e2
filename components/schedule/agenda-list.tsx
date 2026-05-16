"use client"

import { format, parseISO } from "date-fns"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { statusBadgeVariant, statusDotClass } from "@/lib/schedule/colors"
import { formatDayHeader, formatEventTime } from "@/lib/schedule/group-by-date"
import type { ScheduleEvent } from "@/lib/schedule/types"

type AgendaListProps = {
  grouped: [string, ScheduleEvent[]][]
  onSelectEvent: (event: ScheduleEvent) => void
  selectedDate?: Date
}

export function AgendaList({ grouped, onSelectEvent, selectedDate }: AgendaListProps) {
  if (grouped.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
        {"\uD45C\uC2DC\uD560 \uC77C\uC815\uC774 \uC5C6\uC2B5\uB2C8\uB2E4."}
      </div>
    )
  }

  return (
    <ScrollArea className="h-[min(70vh,640px)] pr-3">
      <div className="space-y-6">
        {grouped.map(([dateKey, events]) => {
          const date = parseISO(`${dateKey}T12:00:00`)
          const isSelected = selectedDate && format(selectedDate, "yyyy-MM-dd") === dateKey

          return (
            <section key={dateKey}>
              <div
                className={`sticky top-0 z-10 mb-2 flex items-center justify-between rounded-md px-2 py-1.5 backdrop-blur-sm ${
                  isSelected ? "bg-primary/10" : "bg-background/80"
                }`}
              >
                <h3 className="text-sm font-semibold">{formatDayHeader(date)}</h3>
                <span className="text-xs text-muted-foreground">
                  {events.length}
                  {"\uAC74"}
                </span>
              </div>
              <ul className="space-y-2">
                {events.map((event) => (
                  <li key={event.id}>
                    <Card
                      className="cursor-pointer transition-colors hover:bg-muted/50"
                      onClick={() => onSelectEvent(event)}
                    >
                      <CardContent className="flex gap-3 py-3">
                        <span
                          className={`mt-1.5 size-2 shrink-0 rounded-full ${statusDotClass(event.status)}`}
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="font-medium leading-snug">{event.title}</p>
                            {event.status && (
                              <Badge variant={statusBadgeVariant(event.status)} className="shrink-0">
                                {event.status}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{formatEventTime(event)}</p>
                          {event.owner && (
                            <p className="text-xs text-muted-foreground">
                              {"\uB2F4\uB2F9 \u00B7 "}
                              {event.owner}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </ScrollArea>
  )
}
