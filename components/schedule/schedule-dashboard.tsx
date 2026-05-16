"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  addMonths,
  addWeeks,
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  subMonths,
  subWeeks,
} from "date-fns"
import { ko } from "date-fns/locale"
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  RefreshCw,
  Rows3,
} from "lucide-react"

import { AgendaList } from "@/components/schedule/agenda-list"
import { EventDetailSheet } from "@/components/schedule/event-detail-sheet"
import { MonthView } from "@/components/schedule/month-view"
import { ScheduleFiltersPanel } from "@/components/schedule/schedule-filters"
import { ScheduleKpis } from "@/components/schedule/schedule-kpis"
import { TimelineView } from "@/components/schedule/timeline-view"
import { WeekView } from "@/components/schedule/week-view"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  countByStatus,
  countThisWeek,
  countToday,
  filterEvents,
  uniqueValues,
  type ScheduleFilters,
} from "@/lib/schedule/filters"
import { groupEventsByDate } from "@/lib/schedule/group-by-date"
import type { ScheduleApiResponse, ScheduleEvent } from "@/lib/schedule/types"

type ViewMode = "month" | "week" | "agenda" | "timeline"

export function ScheduleDashboard() {
  const [data, setData] = useState<ScheduleApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<ViewMode>("month")
  const [cursorDate, setCursorDate] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [filters, setFilters] = useState<ScheduleFilters>({
    search: "",
    statuses: [],
    owners: [],
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/schedule", { cache: "no-store" })
      if (!res.ok) throw new Error(`\uB370\uC774\uD130 \uB85C\uB4DC \uC2E4\uD328 (${res.status})`)
      const json = (await res.json()) as ScheduleApiResponse
      setData(json)
    } catch (e) {
      setError(e instanceof Error ? e.message : "\uC54C \uC218 \uC5C6\uB294 \uC624\uB958")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const allEvents = data?.events ?? []
  const filteredEvents = useMemo(
    () => filterEvents(allEvents, filters),
    [allEvents, filters]
  )

  const statuses = useMemo(() => uniqueValues(allEvents, "status"), [allEvents])
  const owners = useMemo(() => uniqueValues(allEvents, "owner"), [allEvents])

  const today = new Date()
  const monthStart = startOfMonth(cursorDate)
  const monthEnd = endOfMonth(cursorDate)

  const agendaGrouped = useMemo(() => {
    const map = groupEventsByDate(filteredEvents)
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b))
  }, [filteredEvents])

  const selectedDayEvents = useMemo(() => {
    const key = format(selectedDate, "yyyy-MM-dd")
    return agendaGrouped.find(([d]) => d === key)?.[1] ?? []
  }, [agendaGrouped, selectedDate])

  const goToday = () => {
    const now = new Date()
    setCursorDate(now)
    setSelectedDate(now)
  }

  const navigate = (direction: -1 | 1) => {
    if (view === "month" || view === "timeline") {
      setCursorDate((d) => (direction === 1 ? addMonths(d, 1) : subMonths(d, 1)))
    } else {
      setCursorDate((d) => (direction === 1 ? addWeeks(d, 1) : subWeeks(d, 1)))
    }
  }

  const handleSelectEvent = (event: ScheduleEvent) => {
    setSelectedEvent(event)
    setSheetOpen(true)
  }

  const periodLabel =
    view === "week"
      ? `${format(cursorDate, "yyyy\uB144 M\uC6D4", { locale: ko })} \u00B7 \uC8FC\uAC04`
      : format(cursorDate, "yyyy\uB144 M\uC6D4", { locale: ko })

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
                <Calendar className="size-5 text-primary" />
                {"\uC77C\uC815 \uB300\uC2DC\uBCF4\uB4DC"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {data?.fetchedAt
                  ? `\uB9C8\uC9C0\uB9C9 \uB3D9\uAE30\uD654 \u00B7 ${format(parseISO(data.fetchedAt), "M/d HH:mm", { locale: ko })}`
                  : "\uB3D9\uAE30\uD654 \uC911..."}
                {data?.source === "sample" && " \u00B7 \uC0D8\uD50C \uB370\uC774\uD130"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToday}>
                {"\uC624\uB298"}
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => navigate(-1)}
                aria-label={"\uC774\uC804"}
              >
                <ChevronLeft />
              </Button>
              <span className="min-w-32 text-center text-sm font-medium">{periodLabel}</span>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => navigate(1)}
                aria-label={"\uB2E4\uC74C"}
              >
                <ChevronRight />
              </Button>
              <Button variant="outline" size="sm" onClick={() => void loadData()} disabled={loading}>
                <RefreshCw className={loading ? "animate-spin" : ""} />
                {"\uC0C8\uB85C\uACE0\uCE68"}
              </Button>
            </div>
          </div>

          <ScheduleKpis
            loading={loading}
            todayCount={countToday(filteredEvents, today)}
            weekCount={countThisWeek(filteredEvents, today)}
            inProgressCount={countByStatus(filteredEvents, /\uC9C4\uD589|progress/i)}
            doneCount={countByStatus(filteredEvents, /\uC644\uB8CC|done|complete/i)}
            delayedCount={countByStatus(filteredEvents, /\uC9C0\uC5F0|delay|overdue/i)}
          />
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-xl border bg-card p-4">
            <ScheduleFiltersPanel
              filters={filters}
              statuses={statuses}
              owners={owners}
              onChange={setFilters}
            />
          </div>
        </aside>

        <div className="min-w-0 space-y-4">
          {data?.warning && (
            <Alert>
              <AlertCircle className="size-4" />
              <AlertTitle>{"\uB370\uC774\uD130 \uC548\uB0B4"}</AlertTitle>
              <AlertDescription>{data.warning}</AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertTitle>{"\uC624\uB958"}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="lg:hidden">
            <div className="rounded-xl border bg-card p-4">
              <ScheduleFiltersPanel
                filters={filters}
                statuses={statuses}
                owners={owners}
                onChange={setFilters}
              />
            </div>
          </div>

          {loading && !data ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-[400px] w-full" />
            </div>
          ) : (
            <Tabs value={view} onValueChange={(v) => setView(v as ViewMode)}>
              <TabsList className="w-full justify-start overflow-x-auto">
                <TabsTrigger value="month">{"\uC6D4\uAC04"}</TabsTrigger>
                <TabsTrigger value="week">{"\uC8FC\uAC04"}</TabsTrigger>
                <TabsTrigger value="agenda">
                  <LayoutList className="size-4" />
                  {"\uC77C\uC815\uBAA9\uB85D"}
                </TabsTrigger>
                <TabsTrigger value="timeline">
                  <Rows3 className="size-4" />
                  {"\uD0C0\uC784\uB77C\uC778"}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="month" className="mt-4">
                <MonthView
                  month={cursorDate}
                  events={filteredEvents}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                  onSelectEvent={handleSelectEvent}
                />
                {selectedDayEvents.length > 0 && (
                  <div className="mt-6 rounded-xl border bg-card p-4">
                    <h2 className="mb-3 text-sm font-semibold">
                      {format(selectedDate, "M\uC6D4 d\uC77C", { locale: ko })}{" "}
                      {"\uC77C\uC815"}
                    </h2>
                    <AgendaList
                      grouped={[[format(selectedDate, "yyyy-MM-dd"), selectedDayEvents]]}
                      onSelectEvent={handleSelectEvent}
                      selectedDate={selectedDate}
                    />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="week" className="mt-4">
                <WeekView
                  anchorDate={cursorDate}
                  events={filteredEvents}
                  onSelectEvent={handleSelectEvent}
                  onSelectDate={setSelectedDate}
                />
              </TabsContent>

              <TabsContent value="agenda" className="mt-4">
                <AgendaList
                  grouped={agendaGrouped}
                  onSelectEvent={handleSelectEvent}
                  selectedDate={selectedDate}
                />
              </TabsContent>

              <TabsContent value="timeline" className="mt-4">
                <TimelineView
                  events={filteredEvents}
                  rangeStart={monthStart}
                  rangeEnd={monthEnd}
                  onSelectEvent={handleSelectEvent}
                />
              </TabsContent>
            </Tabs>
          )}

          {data && data.invalidRows.length > 0 && (
            <Alert>
              <AlertCircle className="size-4" />
              <AlertTitle>
                {"\uAC80\uD1A0 \uD544\uC694"} ({data.invalidRows.length}
                {"\uD589"})
              </AlertTitle>
              <AlertDescription>
                <ul className="mt-2 list-inside list-disc text-sm">
                  {data.invalidRows.slice(0, 5).map((row) => (
                    <li key={row.row}>
                      {row.row}
                      {"\uD589: "}
                      {row.reason}
                    </li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </div>
      </main>

      <EventDetailSheet event={selectedEvent} open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  )
}
