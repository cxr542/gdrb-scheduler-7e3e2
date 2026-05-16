import Papa from "papaparse"

import type { ScheduleRow } from "./types"

export function parseCsv(text: string): ScheduleRow[] {
  const result = Papa.parse<ScheduleRow>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  })

  if (result.errors.length > 0) {
    const message = result.errors.map((e) => e.message).join("; ")
    throw new Error(`CSV parse error: ${message}`)
  }

  return result.data.filter((row) =>
    Object.values(row).some((v) => typeof v === "string" && v.trim() !== "")
  )
}
