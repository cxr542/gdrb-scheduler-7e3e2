import { addDays, endOfDay, startOfDay } from "date-fns"

import { buildColumnIndex, getCell } from "./column-map"
import { hasTimeComponent, parseFlexibleDate } from "./parse-date"
import type { ScheduleEvent, ScheduleRow } from "./types"

export function normalizeRows(
  rows: ScheduleRow[]
): { events: ScheduleEvent[]; invalidRows: { row: number; reason: string; raw: ScheduleRow }[] } {
  if (rows.length === 0) {
    return { events: [], invalidRows: [] }
  }

  const headers = Object.keys(rows[0] ?? {})
  const columns = buildColumnIndex(headers)
  const events: ScheduleEvent[] = []
  const invalidRows: { row: number; reason: string; raw: ScheduleRow }[] = []

  rows.forEach((row, index) => {
    const rowNum = index + 2
    const title =
      getCell(row, columns.title) ||
      getCell(row, headers.find((h) => !Object.values(columns).includes(h)))

    const startRaw = getCell(row, columns.start)
    const endRaw = getCell(row, columns.end)

    if (!title && !startRaw) {
      return
    }

    if (!startRaw) {
      invalidRows.push({ row: rowNum, reason: "시작일(날짜)이 없습니다.", raw: row })
      return
    }

    const startDate = parseFlexibleDate(startRaw)
    if (!startDate) {
      invalidRows.push({
        row: rowNum,
        reason: `시작일 형식을 인식할 수 없습니다: "${startRaw}"`,
        raw: row,
      })
      return
    }

    let endDate: Date | undefined
    if (endRaw) {
      const parsedEnd = parseFlexibleDate(endRaw)
      if (!parsedEnd) {
        invalidRows.push({
          row: rowNum,
          reason: `종료일 형식을 인식할 수 없습니다: "${endRaw}"`,
          raw: row,
        })
        return
      }
      endDate = parsedEnd
    }

    const allDay = !hasTimeComponent(startRaw) && (!endRaw || !hasTimeComponent(endRaw))

    let startIso: string
    let endIso: string | undefined

    if (allDay) {
      startIso = startOfDay(startDate).toISOString()
      if (endDate) {
        endIso = endOfDay(endDate).toISOString()
      } else {
        endIso = endOfDay(startDate).toISOString()
      }
    } else {
      startIso = startDate.toISOString()
      if (endDate) {
        endIso = endDate.toISOString()
      } else {
        endIso = addDays(startDate, 0).toISOString()
      }
    }

    events.push({
      id: `row-${rowNum}`,
      title: title || "(제목 없음)",
      start: startIso,
      end: endIso,
      allDay,
      owner: getCell(row, columns.owner) || undefined,
      status: getCell(row, columns.status) || undefined,
      category: getCell(row, columns.category) || undefined,
      note: getCell(row, columns.note) || undefined,
      raw: row,
    })
  })

  events.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())

  return { events, invalidRows }
}
