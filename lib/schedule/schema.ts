import { z } from "zod"

export const scheduleEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  start: z.string(),
  end: z.string().optional(),
  allDay: z.boolean(),
  owner: z.string().optional(),
  status: z.string().optional(),
  category: z.string().optional(),
  note: z.string().optional(),
  raw: z.record(z.string(), z.string()),
})

export const scheduleApiResponseSchema = z.object({
  events: z.array(scheduleEventSchema),
  invalidRows: z.array(
    z.object({
      row: z.number(),
      reason: z.string(),
      raw: z.record(z.string(), z.string()),
    })
  ),
  fetchedAt: z.string(),
  source: z.enum(["csv", "sample"]),
  warning: z.string().optional(),
})
