'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { MatchResult } from './types'

export interface PersonForm {
  hangul: string
  hanja: string
  unknownHanja: boolean
  nativeKorean: boolean
}

const emptyPerson = (): PersonForm => ({ hangul: '', hanja: '', unknownHanja: false, nativeKorean: false })

// 생년월일은 브라우저 안에서만 계산하고 서버로 보내지 않는다.
export interface BirthForm {
  year: string
  month: string
  day: string
  calendar: 'solar' | 'lunar'
  leapMonth: boolean
  time: string // 'HH:MM', '' = 모름
  skipped: boolean
}

const emptyBirth = (): BirthForm => ({ year: '', month: '', day: '', calendar: 'solar', leapMonth: false, time: '', skipped: true })

export type Step = 0 | 1 | 2 | 3 | 4 // 가문 → 3대 이름 → 고향 → 생년월일 → 결과
export const RESULT_STEP = 4

interface JokboState {
  step: Step
  surname: string
  clanId: number | null // null = 본관 모름
  self: PersonForm
  father: PersonForm
  grandfather: PersonForm
  hometown: string
  birth: BirthForm
  result: MatchResult | null
  setStep: (s: Step) => void
  setClan: (surname: string, clanId: number | null) => void
  setPerson: (who: 'self' | 'father' | 'grandfather', patch: Partial<PersonForm>) => void
  setHometown: (v: string) => void
  setBirth: (patch: Partial<BirthForm>) => void
  setResult: (r: MatchResult | null) => void
  reset: () => void
}

const initial = {
  step: 0 as Step,
  surname: '',
  clanId: null,
  self: emptyPerson(),
  father: emptyPerson(),
  grandfather: emptyPerson(),
  hometown: '',
  birth: emptyBirth(),
  result: null,
}

// sessionStorage: 탭을 닫으면 가족 이름이 사라지도록
export const useJokbo = create<JokboState>()(
  persist(
    (set) => ({
      ...initial,
      setStep: (step) => set({ step }),
      setClan: (surname, clanId) => set({ surname, clanId }),
      setPerson: (who, patch) => set((s) => ({ [who]: { ...s[who], ...patch } })),
      setHometown: (hometown) => set({ hometown }),
      setBirth: (patch) => set((s) => ({ birth: { ...s.birth, ...patch } })),
      setResult: (result) => set({ result }),
      reset: () => set({ ...initial, self: emptyPerson(), father: emptyPerson(), grandfather: emptyPerson(), birth: emptyBirth() }),
    }),
    {
      name: 'jokbo-lab',
      version: 2, // v1(4단계) 상태는 버린다
      migrate: () => ({}) as never,
      storage: createJSONStorage(() => {
        try {
          return sessionStorage
        } catch {
          return { getItem: () => null, setItem: () => {}, removeItem: () => {} }
        }
      }),
    },
  ),
)
