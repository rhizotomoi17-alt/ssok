'use client'

import { Loader2, Lock } from 'lucide-react'
import { useState } from 'react'
import { useJokbo } from '@/lib/jokbo/store'
import { birthFromForm } from '@/lib/saju/form'
import { computeSaju, MAX_YEAR, MIN_YEAR } from '@/lib/saju/saju'
import { cn } from '@/lib/utils'
import { submitMatch } from './submit'
import { GhostButton, PrimaryButton, TextField, Toggle, serif } from './ui'

const digits = (v: string, max: number) => v.replace(/\D/g, '').slice(0, max)

export function BirthStep() {
  const { birth, setBirth, setStep } = useJokbo()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const unknownTime = birth.time === ''
  const [timeOpen, setTimeOpen] = useState(!unknownTime)

  async function go(withSaju: boolean) {
    setError(null)
    if (withSaju) {
      const input = birthFromForm(birth)
      if (!input) return setError('생년월일을 모두 입력해 주세요.')
      try {
        computeSaju(input)
      } catch (e) {
        return setError(e instanceof Error ? e.message : '날짜를 확인해 주세요.')
      }
    }
    setBirth({ skipped: !withSaju })
    setLoading(true)
    try {
      await submitMatch()
    } catch (e) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-[#8a7862]">4 / 4</p>
        <h2 className={cn(serif, 'mt-1 text-2xl font-bold')}>언제 태어났나요?</h2>
        <p className="mt-1 text-sm text-[#6b5a47]">
          사주의 다섯 기운(木火土金水) 중 내게 부족한 기운을 찾아, 내 이름과 가문 인물이 그 기운을 채워 주는지 보여드려요.
        </p>
      </header>

      <div className="flex gap-2">
        {(['solar', 'lunar'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setBirth({ calendar: c })}
            className={cn(
              'h-10 flex-1 rounded-lg border text-sm font-medium transition',
              birth.calendar === c ? 'border-[#241c15] bg-[#241c15] text-[#f6f0e4]' : 'border-[#d9ccb4] bg-white/50',
            )}
          >
            {c === 'solar' ? '양력' : '음력'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2">
        <TextField
          label="년"
          inputMode="numeric"
          placeholder="2001"
          value={birth.year}
          onChange={(e) => setBirth({ year: digits(e.target.value, 4) })}
        />
        <TextField
          label="월"
          inputMode="numeric"
          placeholder="7"
          value={birth.month}
          onChange={(e) => setBirth({ month: digits(e.target.value, 2) })}
        />
        <TextField
          label="일"
          inputMode="numeric"
          placeholder="15"
          value={birth.day}
          onChange={(e) => setBirth({ day: digits(e.target.value, 2) })}
        />
      </div>
      {birth.calendar === 'lunar' && (
        <Toggle checked={birth.leapMonth} onChange={(v) => setBirth({ leapMonth: v })} label="윤달이에요" />
      )}

      <div className="space-y-2">
        <div className="flex gap-2">
          <Toggle
            checked={!timeOpen}
            onChange={(v) => {
              setTimeOpen(!v)
              if (v) setBirth({ time: '' })
            }}
            label="태어난 시간 모름"
          />
        </div>
        {timeOpen && (
          <TextField
            label="태어난 시간"
            type="time"
            value={birth.time}
            onChange={(e) => setBirth({ time: e.target.value })}
            hint="모르면 시주(時柱)를 빼고 6글자로 봅니다."
          />
        )}
      </div>

      <p className="flex items-start gap-2 rounded-xl bg-[#ede4d3] p-3 text-xs text-[#5a4a3a]">
        <Lock className="mt-0.5 size-3.5 shrink-0" />
        생년월일은 서버로 전송되지 않고 이 브라우저 안에서만 계산돼요. ({MIN_YEAR}~{MAX_YEAR}년생 지원)
      </p>

      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}

      <div className="flex gap-3">
        <GhostButton onClick={() => setStep(2)} disabled={loading}>이전</GhostButton>
        <PrimaryButton onClick={() => go(true)} disabled={loading}>
          {loading ? <Loader2 className="mx-auto size-5 animate-spin" /> : '뿌리 사주 보기'}
        </PrimaryButton>
      </div>
      <button
        type="button"
        onClick={() => go(false)}
        disabled={loading}
        className="w-full text-center text-sm text-[#8a7862] underline underline-offset-4"
      >
        사주 없이 가문만 보기
      </button>
    </div>
  )
}
