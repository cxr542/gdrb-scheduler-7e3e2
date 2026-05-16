import { NextResponse } from "next/server"

import { fetchScheduleData } from "@/lib/schedule/fetch"

export async function GET() {
  const data = await fetchScheduleData()
  return NextResponse.json(data)
}
