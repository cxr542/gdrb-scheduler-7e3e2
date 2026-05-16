"use client"

import {
  addDays,
  eachDayOfInterval,
  endOfWeek,
  format,
  getHours,
  getMinutes,
  isToday,
  parseISO,
  startOfWeek,
} from "date-fns"
import { ko } from "date-fns/locale"

import { cn } from "@/lib/utils"
import { statusDotClass } from "@/lib/schedule/colors"
import { getEventsForDay } from "@/lib/schedule/group-by-date"
import type { ScheduleEvent } from "@/lib/schedule/types"

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8)

type WeekViewProps = {
  anchorDate: Date
  events: ScheduleEvent[]
  onSelectEvent: (event: ScheduleEvent) => void
  onSelectDate: (date: Date) => void
}

export function WeekView({ anchorDate, events, onSelectEvent, onSelectDate }: WeekViewProps) {
  const weekStart = startOfWeek(anchorDate, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(anchorDate, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd })
  const now = new Date()

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[720px]">
        <div className="grid grid-cols-8 border-b">
          <div className="p-2 text-xs text-muted-foreground" />
          {days.map((day) => (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              className={cn(
                "border-l p-2 text-center text-sm transition-colors hover:bg-muted/50",
                isToday(day) && "bg-primary/5 font-semibold text-primary"
              )}
            >
              <div>{format(day, "EEE", { locale: ko })}</div>
              <div className="text-lg tabular-nums">{format(day, "d")}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-8">
          <div className="border-r">
            {HOURS.map((h) => (
              <div key={h} className="h-12 border-b px-2 text-[10px] text-muted-foreground">
                {String(h).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {days.map((day) => {
            const dayEvents = getEventsForDay(events, day)
            const allDay = dayEvents.filter((e) => e.allDay)
            const timed = dayEvents.filter((e) => !e.allDay)

            return (
              <div key={day.toISOString()} className="relative border-l">
                {allDay.length > 0 && (
                  <div className="space-y-0.5 border-b bg-muted/30 p-1">
                    {allDay.map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        className="flex w-full items-center gap-1 truncate rounded bg-primary/10 px-1 py-0.5 text-left text-[10px] hover:bg-primary/20"
                      >
                        <span className={cn("size-1.5 rounded-full", statusDotClass(event.status))} />
                        <span className="truncate">{event.title}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="relative" style={{ height: HOURS.length * 48 }}>
                  {HOURS.map((h) => (
                    <div key={h} className="absolute w-full border-b" style={{ top: (h - 8) * 48 }} />
                  ))}

                  {isToday(day) && (
                    <div
                      className="pointer-events-none absolute z-10 w-full border-t-2 border-destructive"
                      style={{
                        top: `${((getHours(now) - 8) * 60 + getMinutes(now)) / 60 * 48}px`,
                      }}
                    />
                  )}

                  {timed.map((event) => {
                    const start = parseISO(event.start)
                    const end = event.end ? parseISO(event.end) : addDays(start, 0)
                    const startHour = getHours(start) + getMinutes(start) / 60
                    const endHour = getHours(end) + getMinutes(end) / 60
                    const top = Math.max(0, (startHour - 8) * 48)
                    const height = Math.max(24, (endHour - startHour) * 48)

                    if (startHour < 8 || startHour > 20) return null

                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        style={{ top, height }}
                        className="absolute right-0.5 left-0.5 z-20 overflow-hidden rounded border border-primary/20 bg-primary/15 p-1 text-left text-[10px] hover:bg-primary/25"
                      >
                        <span className="line-clamp-2 font-medium">{event.title}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

