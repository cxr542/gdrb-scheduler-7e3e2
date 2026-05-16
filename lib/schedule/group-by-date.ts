import {
  eachDayOfInterval,
  endOfDay,
  format,
  isSameDay,
  isWithinInterval,
  parseISO,
  startOfDay,
} from "date-fns"
import { ko } from "date-fns/locale"

import type { ScheduleEvent } from "./types"

export function parseEventDate(iso: string): Date {
  return parseISO(iso)
}

export function eventOccursOnDay(event: ScheduleEvent, day: Date): boolean {
  const start = parseEventDate(event.start)
  const end = event.end ? parseEventDate(event.end) : start

  return isWithinInterval(day, {
    start: startOfDay(start),
    end: endOfDay(end),
  })
}

export function getEventsForDay(events: ScheduleEvent[], day: Date): ScheduleEvent[] {
  return events.filter((e) => eventOccursOnDay(e, day))
}

export function groupEventsByDate(events: ScheduleEvent[]): Map<string, ScheduleEvent[]> {
  const map = new Map<string, ScheduleEvent[]>()

  for (const event of events) {
    const start = parseEventDate(event.start)
    const end = event.end ? parseEventDate(event.end) : start
    const days = eachDayOfInterval({ start: startOfDay(start), end: startOfDay(end) })

    for (const day of days) {
      const key = format(day, "yyyy-MM-dd")
      const list = map.get(key) ?? []
      if (!list.some((e) => e.id === event.id)) {
        list.push(event)
      }
      map.set(key, list)
    }
  }

  for (const [, list] of map) {
    list.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
  }

  return map
}

export function formatDayHeader(date: Date): string {
  return format(date, "M월 d일 EEEE", { locale: ko })
}

export function formatEventTime(event: ScheduleEvent): string {
  if (event.allDay) return "종일"
  const start = parseEventDate(event.start)
  const end = event.end ? parseEventDate(event.end) : null
  const startStr = format(start, "HH:mm")
  if (!end) return startStr
  return `${startStr} – ${format(end, "HH:mm")}`
}

export function isEventToday(event: ScheduleEvent, today: Date): boolean {
  return eventOccursOnDay(event, today)
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return isSameDay(a, b)
}
