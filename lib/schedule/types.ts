export type ScheduleEvent = {
  id: string
  title: string
  start: string
  end?: string
  allDay: boolean
  owner?: string
  status?: string
  category?: string
  note?: string
  raw: Record<string, string>
}

export type ScheduleRow = Record<string, string>

export type ScheduleApiResponse = {
  events: ScheduleEvent[]
  invalidRows: { row: number; reason: string; raw: ScheduleRow }[]
  fetchedAt: string
  source: "csv" | "sample"
  warning?: string
}
