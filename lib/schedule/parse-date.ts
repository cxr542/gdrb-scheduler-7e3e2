import { parse, isValid } from "date-fns"

const FORMATS = [
  "yyyy-MM-dd HH:mm",
  "yyyy-MM-dd'T'HH:mm:ss",
  "yyyy-MM-dd'T'HH:mm",
  "yyyy-MM-dd",
  "yyyy.MM.dd HH:mm",
  "yyyy.MM.dd",
  "yyyy/MM/dd HH:mm",
  "yyyy/MM/dd",
  "M/d/yyyy HH:mm",
  "M/d/yyyy",
  "M/d/yy",
  "yyyy년 M월 d일 HH:mm",
  "yyyy년 M월 d일",
]

export function parseFlexibleDate(value: string): Date | null {
  const trimmed = value.trim()
  if (!trimmed) return null

  for (const format of FORMATS) {
    const parsed = parse(trimmed, format, new Date())
    if (isValid(parsed)) return parsed
  }

  const native = new Date(trimmed)
  if (isValid(native)) return native

  return null
}

export function hasTimeComponent(value: string): boolean {
  return /[T\s]\d{1,2}:\d{2}/.test(value) || /\d{1,2}:\d{2}/.test(value)
}
