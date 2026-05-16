"use client"

import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { ko } from "date-fns/locale"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { statusDotClass } from "@/lib/schedule/colors"
import { getEventsForDay } from "@/lib/schedule/group-by-date"
import type { ScheduleEvent } from "@/lib/schedule/types"

const WEEKDAYS = [
  "\uC6D4",
  "\uD654",
  "\uC218",
  "\uBAA9",
  "\uAE08",
  "\uD1A0",
  "\uC77C",
]

type MonthViewProps = {
  month: Date
  events: ScheduleEvent[]
  selectedDate: Date
  onSelectDate: (date: Date) => void
  onSelectEvent: (event: ScheduleEvent) => void
}

export function MonthView({
  month,
  events,
  selectedDate,
  onSelectDate,
  onSelectEvent,
}: MonthViewProps) {
  const monthStart = startOfMonth(month)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })
  const today = new Date()

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-px text-center text-xs font-medium text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-2">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dayEvents = getEventsForDay(events, day)
          const visible = dayEvents.slice(0, 3)
          const overflow = dayEvents.length - visible.length
          const isToday = isSameDay(day, today)
          const isSelected = isSameDay(day, selectedDate)
          const inMonth = isSameMonth(day, month)

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              aria-label={format(day, "yyyy\uB144 M\uC6D4 d\uC77C", { locale: ko })}
              className={cn(
                "flex min-h-[88px] flex-col rounded-lg border p-1.5 text-left transition-colors sm:min-h-[100px]",
                inMonth ? "bg-card" : "bg-muted/30 text-muted-foreground",
                isSelected && "ring-2 ring-primary ring-offset-1",
                isToday && "border-primary/50 bg-primary/5"
              )}
            >
              <span
                className={cn(
                  "mb-1 inline-flex size-6 items-center justify-center rounded-full text-xs font-medium",
                  isToday && "bg-primary text-primary-foreground"
                )}
              >
                {format(day, "d")}
              </span>
              <ul className="flex flex-1 flex-col gap-0.5 overflow-hidden">
                {visible.map((event) => (
                  <li key={event.id}>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectEvent(event)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          e.stopPropagation()
                          onSelectEvent(event)
                        }
                      }}
                      className="flex items-center gap-1 truncate rounded px-1 py-0.5 text-[10px] leading-tight hover:bg-muted sm:text-xs"
                    >
                      <span
                        className={cn("size-1.5 shrink-0 rounded-full", statusDotClass(event.status))}
                      />
                      <span className="truncate">{event.title}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {overflow > 0 && (
                <Badge variant="secondary" className="mt-auto w-fit px-1 py-0 text-[10px]">
                  +{overflow}
                </Badge>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
