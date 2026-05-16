import { normalizeRows } from "./normalize"
import { parseCsv } from "./parse-csv"
import { getSampleScheduleResponse } from "./sample-data"
import { scheduleApiResponseSchema } from "./schema"
import type { ScheduleApiResponse } from "./types"

const REVALIDATE_SECONDS = 300

const DEFAULT_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1P--wtuvsTjwTc4ry_fk7GSQmgqqXL9QSUF0ZHNBtw24/export?format=csv&gid=0"

export async function fetchScheduleData(): Promise<ScheduleApiResponse> {
  const csvUrl = process.env.SCHEDULE_CSV_URL || DEFAULT_CSV_URL

  if (!csvUrl) {
    return getSampleScheduleResponse()
  }

  try {
    const res = await fetch(csvUrl, {
      next: { revalidate: REVALIDATE_SECONDS },
      headers: { Accept: "text/csv" },
    })

    if (!res.ok) {
      throw new Error(`CSV fetch failed: ${res.status} ${res.statusText}`)
    }

    const text = await res.text()
    const rows = parseCsv(text)
    const { events, invalidRows } = normalizeRows(rows)

    if (events.length === 0 && invalidRows.length === 0) {
      throw new Error("CSV에 유효한 일정 행이 없습니다.")
    }

    const response: ScheduleApiResponse = {
      events,
      invalidRows,
      fetchedAt: new Date().toISOString(),
      source: "csv",
    }

    return scheduleApiResponseSchema.parse(response)
  } catch (error) {
    const sample = getSampleScheduleResponse()
    const message = error instanceof Error ? error.message : "Unknown error"
    return {
      ...sample,
      warning: `${sample.warning ?? ""} (${message})`.trim(),
    }
  }
}
