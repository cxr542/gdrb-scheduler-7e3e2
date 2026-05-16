import {
  endOfWeek,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfWeek,
} from "date-fns"

import type { ScheduleEvent } from "./types"
import { eventOccursOnDay } from "./group-by-date"

export type ScheduleFilters = {
  search: string
  statuses: string[]
  owners: string[]
}

export function filterEvents(
  events: ScheduleEvent[],
  filters: ScheduleFilters
): ScheduleEvent[] {
  const q = filters.search.trim().toLowerCase()

  return events.filter((event) => {
    if (filters.statuses.length > 0) {
      const status = (event.status ?? "").trim()
      if (!filters.statuses.includes(status)) return false
    }

    if (filters.owners.length > 0) {
      const owner = (event.owner ?? "").trim()
      if (!filters.owners.includes(owner)) return false
    }

    if (!q) return true

    const haystack = [
      event.title,
      event.owner,
      event.status,
      event.category,
      event.note,
      ...Object.values(event.raw),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()

    return haystack.includes(q)
  })
}

export function countToday(events: ScheduleEvent[], today: Date): number {
  return events.filter((e) => eventOccursOnDay(e, today)).length
}

export function countThisWeek(events: ScheduleEvent[], today: Date): number {
  const weekStart = startOfWeek(today, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 })

  return events.filter((event) => {
    const start = parseISO(event.start)
    const end = event.end ? parseISO(event.end) : start
    return (
      isWithinInterval(start, { start: weekStart, end: weekEnd }) ||
      isWithinInterval(end, { start: weekStart, end: weekEnd }) ||
      (start <= weekStart && end >= weekEnd)
    )
  }).length
}

export function countByStatus(events: ScheduleEvent[], matcher: RegExp): number {
  return events.filter((e) => e.status && matcher.test(e.status)).length
}

export function uniqueValues(events: ScheduleEvent[], key: "status" | "owner"): string[] {
  const set = new Set<string>()
  for (const e of events) {
    const val = (key === "status" ? e.status : e.owner)?.trim()
    if (val) set.add(val)
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ko"))
}

export function eventsInRange(
  events: ScheduleEvent[],
  rangeStart: Date,
  rangeEnd: Date
): ScheduleEvent[] {
  return events.filter((event) => {
    const start = parseISO(event.start)
    const end = event.end ? parseISO(event.end) : start
    return (
      isWithinInterval(startOfDay(start), {
        start: startOfDay(rangeStart),
        end: rangeEnd,
      }) ||
      isWithinInterval(startOfDay(end), {
        start: startOfDay(rangeStart),
        end: rangeEnd,
      }) ||
      (start <= rangeStart && end >= rangeEnd)
    )
  })
}
