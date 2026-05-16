"use client"

import { format, parseISO } from "date-fns"
import { ko } from "date-fns/locale"

import { Badge } from "@/components/ui/badge"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { statusBadgeVariant } from "@/lib/schedule/colors"
import { formatEventTime } from "@/lib/schedule/group-by-date"
import type { ScheduleEvent } from "@/lib/schedule/types"

type EventDetailSheetProps = {
  event: ScheduleEvent | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EventDetailSheet({ event, open, onOpenChange }: EventDetailSheetProps) {
  if (!event) return null

  const start = parseISO(event.start)
  const end = event.end ? parseISO(event.end) : null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="pr-8 text-left">{event.title}</SheetTitle>
          <SheetDescription className="text-left">
            {format(start, "yyyy\uB144 M\uC6D4 d\uC77C (EEEE)", { locale: ko })}
            {!event.allDay && ` \u00B7 ${formatEventTime(event)}`}
            {event.allDay && ` \u00B7 \uC885\uC77C`}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 flex flex-wrap gap-2">
          {event.status && (
            <Badge variant={statusBadgeVariant(event.status)}>{event.status}</Badge>
          )}
          {event.category && <Badge variant="outline">{event.category}</Badge>}
          {event.owner && <Badge variant="secondary">{event.owner}</Badge>}
        </div>

        {(event.note || end) && (
          <>
            <Separator className="my-4" />
            <dl className="space-y-3 text-sm">
              {end && (
                <div>
                  <dt className="text-muted-foreground">{"\uC885\uB8CC"}</dt>
                  <dd>{format(end, "yyyy-MM-dd HH:mm", { locale: ko })}</dd>
                </div>
              )}
              {event.note && (
                <div>
                  <dt className="text-muted-foreground">{"\uBA54\uBAA8"}</dt>
                  <dd>{event.note}</dd>
                </div>
              )}
            </dl>
          </>
        )}

        <Separator className="my-4" />

        <div className="min-h-0 flex-1 overflow-y-auto">
          <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {"\uC2A4\uD504\uB808\uB4DC\uC2DC\uD2B8 \uC6D0\uBCF8"}
          </p>
          <dl className="space-y-2 text-sm">
            {Object.entries(event.raw).map(([key, value]) => (
              <div key={key} className="grid grid-cols-[minmax(5rem,30%)_1fr] gap-2">
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="break-words">{value || "\u2014"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </SheetContent>
    </Sheet>
  )
}
