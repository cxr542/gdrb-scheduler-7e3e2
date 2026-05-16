"use client"

import { Search, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { ScheduleFilters } from "@/lib/schedule/filters"
import { statusDotClass } from "@/lib/schedule/colors"

type ScheduleFiltersPanelProps = {
  filters: ScheduleFilters
  statuses: string[]
  owners: string[]
  onChange: (filters: ScheduleFilters) => void
}

export function ScheduleFiltersPanel({
  filters,
  statuses,
  owners,
  onChange,
}: ScheduleFiltersPanelProps) {
  const clearAll = () => onChange({ search: "", statuses: [], owners: [] })

  const hasFilters =
    filters.search || filters.statuses.length > 0 || filters.owners.length > 0

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={"\uC81C\uBAA9, \uB2F4\uB2F9, \uBA54\uBAA8 \uAC80\uC0C9..."}
          className="pl-9"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
      </div>

      {statuses.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{"\uC0C1\uD0DC"}</p>
          <ToggleGroup
            type="multiple"
            variant="outline"
            className="flex flex-wrap justify-start gap-1"
            value={filters.statuses}
            onValueChange={(statuses) => onChange({ ...filters, statuses })}
          >
            {statuses.map((status) => (
              <ToggleGroupItem
                key={status}
                value={status}
                className="gap-1.5 data-[state=on]:bg-primary/10"
              >
                <span className={`size-2 rounded-full ${statusDotClass(status)}`} />
                {status}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}

      {owners.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{"\uB2F4\uB2F9"}</p>
          <ToggleGroup
            type="multiple"
            variant="outline"
            className="flex flex-wrap justify-start gap-1"
            value={filters.owners}
            onValueChange={(ownersSelected) => onChange({ ...filters, owners: ownersSelected })}
          >
            {owners.map((owner) => (
              <ToggleGroupItem key={owner} value={owner}>
                {owner}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}

      {hasFilters && (
        <Button variant="ghost" size="sm" className="w-full" onClick={clearAll}>
          <X className="size-4" />
          {"\uD544\uD130 \uCD08\uAE30\uD654"}
        </Button>
      )}

      <div className="space-y-2 border-t pt-3">
        <p className="text-xs font-medium text-muted-foreground">{"\uBC94\uB840"}</p>
        <div className="flex flex-wrap gap-2">
          {["\uC9C4\uD589\uC911", "\uC608\uC815", "\uC644\uB8CC", "\uC9C0\uC5F0"].map((s) => (
            <Badge key={s} variant="outline" className="gap-1.5 font-normal">
              <span className={`size-2 rounded-full ${statusDotClass(s)}`} />
              {s}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  )
}
