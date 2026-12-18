// 사주팔자 계산. 만세력은 lunar-javascript(MIT)에 위임하고, 한국 시간대 보정만 여기서 한다.
//
// - 연주·월주: 절기(입춘·각 절입) 기준이므로 "절대 시각"이 중요하다. 라이브러리는 중국 표준시(UTC+8)로
//   절기를 계산하므로, 한국 시각을 UTC로 바꾼 뒤 UTC+8 벽시계로 넘긴다.
// - 일주·시주: 태양의 위치(지방시) 기준. 한국 앱 다수가 쓰는 동경 127.5°(UTC+8:30) 보정을 쓴다.
//   즉 자시는 KST 23:30~01:30이고, 23:30 이후 출생은 다음 날 일주(sect 1, 조·야자시 구분 안 함).
import { Lunar, Solar } from 'lunar-javascript'
import type { Element } from '@/lib/jokbo/types'
import { ELEMENTS, type Pillar, pillar } from './ganji'

export interface BirthInput {
  year: number
  month: number
  day: number
  calendar: 'solar' | 'lunar'
  leapMonth?: boolean // 음력 윤달
  hour?: number | null // null = 시간 모름
  minute?: number | null
}

export interface Saju {
  pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null }
  counts: Record<Element, number>
  dayMaster: Element // 일간 오행 = 나를 상징하는 기운
  strongest: Element[]
  lacking: Element[] // 0개인 오행
  solarDate: { year: number; month: number; day: number }
  warnings: string[]
}

export const MIN_YEAR = 1920
export const MAX_YEAR = 2030

/** 한국 표준시 오프셋(분). 1961년 이전은 근사이며 경고를 띄운다. */
function koreaOffsetMinutes(y: number, m: number, d: number, h: number): number {
  const ymdh = y * 1000000 + m * 10000 + d * 100 + h
  // 1987·1988 서머타임 (02:00 시작 ~ 03:00 종료, 벽시계 기준)
  if (ymdh >= 1987051002 && ymdh < 1987101103) return 600
  if (ymdh >= 1988050802 && ymdh < 1988100903) return 600
  // 1954-03-21 ~ 1961-08-09 표준시 UTC+8:30
  if (ymdh >= 1954032100 && ymdh < 1961081000) return 510
  return 540
}

function shift(utcMs: number, offsetMinutes: number) {
  const t = new Date(utcMs + offsetMinutes * 60000)
  return Solar.fromYmdHms(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes(), 0)
}

function eight(utcMs: number) {
  const absolute = shift(utcMs, 480).getLunar().getEightChar() // 절기용 (UTC+8)
  const local = shift(utcMs, 510).getLunar().getEightChar() // 일·시용 (동경 127.5°)
  absolute.setSect(1)
  local.setSect(1)
  return { year: absolute.getYear(), month: absolute.getMonth(), day: local.getDay(), hour: local.getTime() }
}

function toUtc(y: number, m: number, d: number, h: number, mi: number) {
  return Date.UTC(y, m - 1, d, h, mi) - koreaOffsetMinutes(y, m, d, h) * 60000
}

export function validateBirth(b: BirthInput): string | null {
  if (!Number.isInteger(b.year) || b.year < MIN_YEAR || b.year > MAX_YEAR) return `${MIN_YEAR}~${MAX_YEAR}년생만 지원해요`
  if (!Number.isInteger(b.month) || b.month < 1 || b.month > 12) return '월이 올바르지 않아요'
  if (!Number.isInteger(b.day) || b.day < 1 || b.day > 31) return '일이 올바르지 않아요'
  if (b.hour != null && (!Number.isInteger(b.hour) || b.hour < 0 || b.hour > 23)) return '시가 올바르지 않아요'
  if (b.minute != null && (!Number.isInteger(b.minute) || b.minute < 0 || b.minute > 59)) return '분이 올바르지 않아요'
  return null
}

function toSolarDate(b: BirthInput) {
  if (b.calendar === 'solar') {
    const dt = new Date(Date.UTC(b.year, b.month - 1, b.day))
    if (dt.getUTCMonth() !== b.month - 1) throw new Error('존재하지 않는 날짜예요')
    return { year: b.year, month: b.month, day: b.day }
  }
  let s: { getYear(): number; getMonth(): number; getDay(): number }
  try {
    s = Lunar.fromYmd(b.year, b.leapMonth ? -b.month : b.month, b.day).getSolar()
  } catch {
    throw new Error(b.leapMonth ? '그 해에는 해당 윤달이 없어요' : '존재하지 않는 음력 날짜예요')
  }
  return { year: s.getYear(), month: s.getMonth(), day: s.getDay() }
}

export function computeSaju(b: BirthInput): Saju {
  const err = validateBirth(b)
  if (err) throw new Error(err)
  const sd = toSolarDate(b)
  const warnings: string[] = []
  const hourKnown = b.hour != null

  let p: ReturnType<typeof eight>
  if (hourKnown) {
    p = eight(toUtc(sd.year, sd.month, sd.day, b.hour!, b.minute ?? 0))
    if (sd.year < 1961) warnings.push('1961년 이전 출생은 당시 표준시·서머타임 차이로 시주가 다를 수 있어요.')
  } else {
    // 시간을 모르면 정오 기준 일주, 시주 없음. 그날 절입이 있으면 월주가 갈릴 수 있다.
    p = eight(toUtc(sd.year, sd.month, sd.day, 12, 0))
    const early = eight(toUtc(sd.year, sd.month, sd.day, 0, 0))
    const late = eight(toUtc(sd.year, sd.month, sd.day, 23, 29))
    if (early.month !== late.month || early.year !== late.year) {
      warnings.push('태어난 날에 절기가 바뀌어 태어난 시간에 따라 월주(연주)가 달라질 수 있어요.')
    }
  }

  const pillars = {
    year: pillar(p.year),
    month: pillar(p.month),
    day: pillar(p.day),
    hour: hourKnown ? pillar(p.hour) : null,
  }

  const counts = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>
  for (const pl of [pillars.year, pillars.month, pillars.day, pillars.hour]) {
    if (!pl) continue
    counts[pl.stemElement]++
    counts[pl.branchElement]++
  }
  const max = Math.max(...ELEMENTS.map((e) => counts[e]))
  return {
    pillars,
    counts,
    dayMaster: pillars.day.stemElement,
    strongest: ELEMENTS.filter((e) => counts[e] === max),
    lacking: ELEMENTS.filter((e) => counts[e] === 0),
    solarDate: sd,
    warnings,
  }
}
