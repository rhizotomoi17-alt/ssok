'use client'

import { onlyHanja } from '@/lib/jokbo/hanja'
import { type PersonForm, RESULT_STEP, useJokbo } from '@/lib/jokbo/store'
import type { MatchInput, MatchResult, PersonInput } from '@/lib/jokbo/types'

export function toPerson(p: PersonForm): PersonInput | undefined {
  const hangul = p.hangul.replace(/[^가-힣]/g, '')
  if (!hangul) return undefined
  return {
    hangul,
    hanja: p.unknownHanja || p.nativeKorean ? undefined : onlyHanja(p.hanja) || undefined,
    nativeKorean: p.nativeKorean || undefined,
  }
}

/** 이름·고향만 서버로 보낸다. 생년월일은 보내지 않는다. */
export async function submitMatch(): Promise<void> {
  const state = useJokbo.getState()
  const body: MatchInput = {
    surname: state.surname,
    clanId: state.clanId ?? undefined,
    self: toPerson(state.self)!,
    father: toPerson(state.father),
    grandfather: toPerson(state.grandfather),
    hometown: state.hometown || undefined,
  }
  let res: Response
  try {
    res = await fetch('/api/genealogy/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('네트워크 오류가 발생했습니다.')
  }
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? '추론에 실패했습니다.')
  state.setResult(json as MatchResult)
  state.setStep(RESULT_STEP)
  window.scrollTo({ top: 0 })
}
