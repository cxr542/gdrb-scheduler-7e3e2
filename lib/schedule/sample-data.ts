import type { ScheduleApiResponse } from "./types"

export function getSampleScheduleResponse(): ScheduleApiResponse {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")

  return {
    source: "sample",
    fetchedAt: now.toISOString(),
    warning:
      "SCHEDULE_CSV_URL이 설정되지 않았거나 CSV를 불러오지 못해 샘플 데이터를 표시합니다.",
    events: [
      {
        id: "sample-1",
        title: "주간 스프린트 계획",
        start: `${y}-${m}-16T10:00:00.000Z`,
        end: `${y}-${m}-16T11:30:00.000Z`,
        allDay: false,
        owner: "김민수",
        status: "진행중",
        category: "회의",
        note: "스프레드시트 URL을 .env.local에 설정하세요.",
        raw: {
          제목: "주간 스프린트 계획",
          시작일: `${y}-${m}-16 10:00`,
          담당: "김민수",
          상태: "진행중",
        },
      },
      {
        id: "sample-2",
        title: "디자인 리뷰",
        start: `${y}-${m}-17T14:00:00.000Z`,
        end: `${y}-${m}-17T15:00:00.000Z`,
        allDay: false,
        owner: "이지은",
        status: "예정",
        category: "리뷰",
        raw: {
          제목: "디자인 리뷰",
          시작일: `${y}-${m}-17 14:00`,
          담당: "이지은",
          상태: "예정",
        },
      },
      {
        id: "sample-3",
        title: "릴리스 배포",
        start: `${y}-${m}-20T00:00:00.000Z`,
        end: `${y}-${m}-20T23:59:59.999Z`,
        allDay: true,
        owner: "박준호",
        status: "완료",
        category: "배포",
        raw: {
          제목: "릴리스 배포",
          시작일: `${y}-${m}-20`,
          담당: "박준호",
          상태: "완료",
        },
      },
      {
        id: "sample-4",
        title: "월간 회고",
        start: `${y}-${m}-23T16:00:00.000Z`,
        end: `${y}-${m}-23T17:30:00.000Z`,
        allDay: false,
        owner: "팀 전체",
        status: "지연",
        category: "회의",
        raw: {
          제목: "월간 회고",
          시작일: `${y}-${m}-23 16:00`,
          담당: "팀 전체",
          상태: "지연",
        },
      },
    ],
    invalidRows: [],
  }
}
