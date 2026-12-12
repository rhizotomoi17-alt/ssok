import type { BirthForm } from '@/lib/jokbo/store'
import type { BirthInput } from './saju'

/** 입력 폼 → 계산 입력. 비어 있거나 숫자가 아니면 null */
export function birthFromForm(f: BirthForm): BirthInput | null {
  const year = Number(f.year)
  const month = Number(f.month)
  const day = Number(f.day)
  if (!f.year || !f.month || !f.day || [year, month, day].some((n) => !Number.isInteger(n))) return null
  const m = /^(\d{1,2}):(\d{2})$/.exec(f.time)
  return {
    year, month, day,
    calendar: f.calendar,
    leapMonth: f.calendar === 'lunar' && f.leapMonth,
    hour: m ? Number(m[1]) : null,
    minute: m ? Number(m[2]) : null,
  }
}
