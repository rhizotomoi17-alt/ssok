'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BirthStep } from '@/components/jokbo/birth-step'
import { ClanStep } from '@/components/jokbo/clan-step'
import { HometownStep } from '@/components/jokbo/hometown-step'
import { NamesStep } from '@/components/jokbo/names-step'
import { ResultView } from '@/components/jokbo/result-view'
import { serif } from '@/components/jokbo/ui'
import { RESULT_STEP, useJokbo } from '@/lib/jokbo/store'
import { cn } from '@/lib/utils'

const STEPS = [ClanStep, NamesStep, HometownStep, BirthStep, ResultView]

export default function JokboPage() {
  const step = useJokbo((s) => s.step)
  const reset = useJokbo((s) => s.reset)
  // sessionStorage 복원 전 서버 HTML과 불일치하지 않도록 마운트 후 렌더
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const Current = STEPS[step]

  return (
    <main className="mx-auto w-full max-w-md px-4 pb-16 pt-6">
      <nav className="mb-6 flex items-center justify-between">
        <button type="button" onClick={reset} className={cn(serif, 'text-lg font-black tracking-tight')}>
          族譜<span className="text-[#b3261e]">Lab</span>
        </button>
        {mounted && step < RESULT_STEP && (
          <div className="flex gap-1.5" aria-label={`${step + 1}단계 / 4단계`}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cn('h-1.5 w-6 rounded-full', i <= step ? 'bg-[#241c15]' : 'bg-[#d9ccb4]')} />
            ))}
          </div>
        )}
      </nav>

      {mounted && step === 0 && (
        <section className="mb-8">
          <h1 className={cn(serif, 'text-[28px] font-black leading-snug')}>
            내 사주에 없는 기운,<br />우리 가문 조상에게 있다
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6b5a47]">
            <b>뿌리 사주</b> — 생년월일로 내 사주의 오행을 보고, 내 이름 한자와 같은 본관 역사 인물들의 이름에서
            부족한 기운을 찾아 드려요. 돌림자와 본가 지역으로 파·세대도 추정합니다.
          </p>
        </section>
      )}

      {mounted && (
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
          >
            <Current />
          </motion.div>
        </AnimatePresence>
      )}
    </main>
  )
}
