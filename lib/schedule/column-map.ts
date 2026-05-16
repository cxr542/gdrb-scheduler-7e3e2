const ALIASES = {
  title: ["제목", "일정", "내용", "업무", "title", "subject", "name", "task"],
  start: [
    "시작일",
    "시작",
    "시작일시",
    "일자",
    "날짜",
    "date",
    "start",
    "startdate",
    "start_date",
    "시작 날짜",
  ],
  end: ["종료일", "종료", "종료일시", "end", "enddate", "end_date", "마감", "마감일"],
  owner: ["담당", "담당자", "owner", "assignee", "담당자명", "담당인"],
  status: ["상태", "status", "진행상태", "구분"],
  category: ["카테고리", "분류", "유형", "category", "type", "종류"],
  note: ["비고", "메모", "note", "notes", "설명", "remark", "remarks"],
} as const

export type MappedField = keyof typeof ALIASES

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, "")
}

export function buildColumnIndex(headers: string[]): Partial<Record<MappedField, string>> {
  const index: Partial<Record<MappedField, string>> = {}
  const normalized = headers.map((h) => ({ original: h, key: normalizeHeader(h) }))

  for (const field of Object.keys(ALIASES) as MappedField[]) {
    for (const alias of ALIASES[field]) {
      const match = normalized.find((h) => h.key === normalizeHeader(alias))
      if (match) {
        index[field] = match.original
        break
      }
    }
  }

  return index
}

export function getCell(row: Record<string, string>, column?: string): string {
  if (!column) return ""
  return (row[column] ?? "").trim()
}
