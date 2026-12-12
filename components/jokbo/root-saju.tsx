'use client'

import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { AlertCircle, Sparkles } from 'lucide-react'
import { onlyHanja } from '@/lib/jokbo/hanja'
import { type PersonForm, useJokbo } from '@/lib/jokbo/store'
import type { Element, HistoricalFigure } from '@/lib/jokbo/types'
import { birthFromForm } from '@/lib/saju/form'
import { ELEMENT_INFO, ELEMENTS, GENERATES, type Pillar } from '@/lib/saju/ganji'
import type { CharElement } from '@/lib/saju/name'
import { buildRootSaju, type RootSaju } from '@/lib/saju/root'
import { computeSaju, type Saju } from '@/lib/saju/saju'
import { cn } from '@/lib/utils'
import { Badge, serif } from './ui'

export interface RootSajuData {
  saju: Saju
  root: RootSaju
}

function selfGivenHanja(p: PersonForm): string | null {
  if (p.unknownHanja || p.nativeKorean) return null
  return onlyHanja(p.hanja) || null
}

/** 스토어의 입력으로 뿌리 사주 계산. 입력이 없거나 잘못되면 null */
export function useRootSaju(figures: HistoricalFigure[]): RootSajuData | null {
  const birth = useJokbo((s) => s.birth)
  const self = useJokbo((s) => s.self)
  return useMemo(() => {
    if (birth.skipped) return null
    const input = birthFromForm(birth)
    if (!input) return null
    try {
      const saju = computeSaju(input)
      return { saju, root: buildRootSaju(saju, selfGivenHanja(self), figures) }
    } catch {
      return null
    }
  }, [birth, self, figures])
}

const el = (e: Element) => (
  <b style={{ color: ELEMENT_INFO[e].color }}>
    {e}({ELEMENT_INFO[e].hangul})
  </b>
)

function PillarBox({ label, p }: { label: string; p: Pillar | null }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[11px] text-[#8a7862]">{label}</span>
      {p ? (
        <div className={cn(serif, 'flex flex-col items-center rounded-xl border border-[#e3d8c4] bg-white px-3 py-2 text-2xl font-black leading-tight')}>
          <span style={{ color: ELEMENT_INFO[p.stemElement].color }}>{p.hanja[0]}</span>
          <span style={{ color: ELEMENT_INFO[p.branchElement].color }}>{p.hanja[1]}</span>
        </div>
      ) : (
        <div className="flex h-[76px] w-[46px] items-center justify-center rounded-xl border border-dashed border-[#d9ccb4] text-xs text-[#a3937c]">?</div>
      )}
      <span className="text-[11px] text-[#6b5a47]">{p?.hangul ?? '모름'}</span>
    </div>
  )
}

const charLabel = (c: CharElement) => `${c.char}(${c.meaning} ${c.radical} 부수)`

export function RootSajuSection({ data }: { data: RootSajuData }) {
  const { saju, root } = data
  const total = ELEMENTS.reduce((a, e) => a + saju.counts[e], 0)
  const neededText = root.needed.map((e) => `${e}`).join('·')

  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-4">
      <div className="flex items-center gap-2">
        <h3 className={cn(serif, 'text-lg font-bold')}>뿌리 사주</h3>
        <Badge>재미로 보는</Badge>
      </div>

      <div className="rounded-2xl bg-[#241c15] p-5 text-[#f6f0e4]">
        <p className="text-xs opacity-70">태어난 날의 기운 · 일간 {root.archetype.stem}</p>
        <p className={cn(serif, 'mt-1 text-3xl font-black')}>{root.archetype.name}형</p>
        <p className="mt-1 text-sm opacity-90">{root.archetype.line}</p>
      </div>

      <div className="flex justify-center gap-3">
        <PillarBox label="時" p={saju.pillars.hour} />
        <PillarBox label="日" p={saju.pillars.day} />
        <PillarBox label="月" p={saju.pillars.month} />
        <PillarBox label="年" p={saju.pillars.year} />
      </div>

      <div className="space-y-1.5 rounded-2xl border border-[#e3d8c4] bg-white/60 p-4">
        {ELEMENTS.map((e) => (
          <div key={e} className="flex items-center gap-2 text-sm">
            <span className={cn(serif, 'w-6 font-bold')} style={{ color: ELEMENT_INFO[e].color }}>{e}</span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#ede4d3]">
              <div className="h-full rounded-full" style={{ width: `${(saju.counts[e] / total) * 100}%`, background: ELEMENT_INFO[e].color }} />
            </div>
            <span className="w-4 text-right tabular-nums">{saju.counts[e]}</span>
          </div>
        ))}
        <p className="pt-2 text-sm">
          {root.neededIsLacking ? '사주에 없는 기운' : '가장 약한 기운'}: {root.needed.map((e, i) => <span key={e}>{i > 0 && ' · '}{el(e)} {ELEMENT_INFO[e].keyword}</span>)}
        </p>
      </div>

      <div className="space-y-2 rounded-2xl border border-[#e3d8c4] bg-white/60 p-4 text-sm leading-relaxed">
        <p className="font-semibold">내 이름이 채워 주는 기운</p>
        {root.nameChars.length === 0 ? (
          <p className="text-[#6b5a47]">이름 한자를 입력하면 이름 속 기운도 볼 수 있어요.</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {root.nameChars.map((c) => (
                <span key={c.char} className="rounded-lg border border-[#e3d8c4] bg-white px-2 py-1 text-xs">
                  <b className={cn(serif, 'text-base')}>{c.char}</b>{' '}
                  {c.element ? <>{c.meaning} {c.radical} → {el(c.element)}</> : <span className="text-[#8a7862]">{c.radical ?? '?'} 부수 · 중립</span>}
                </span>
              ))}
            </div>
            {root.nameFills.length > 0 ? (
              <p className="flex gap-1.5"><Sparkles className="mt-0.5 size-4 shrink-0 text-[#c27a12]" />
                이름의 {root.nameFills.map(charLabel).join(', ')}가 부족한 {neededText} 기운을 직접 채워 줘요.</p>
            ) : root.nameSupports.length > 0 ? (
              <p>이름의 {root.nameSupports.map(charLabel).join(', ')}는 {neededText}를 낳는 기운이에요 (
                {root.nameSupports.map((c) => `${c.element}→${GENERATES[c.element!]}`).join(', ')} 상생).</p>
            ) : (
              <p className="text-[#6b5a47]">이름 한자의 부수에서는 {neededText} 기운을 찾지 못했어요.</p>
            )}
          </>
        )}
      </div>

      <div className="space-y-2 rounded-2xl border border-[#e3d8c4] bg-white/60 p-4 text-sm leading-relaxed">
        <p className="font-semibold">내게 없는 기운을 가진 가문 인물</p>
        {root.ancestorFills.length === 0 ? (
          root.ancestorSupports.length > 0 ? (
            <>
              <p className="text-[#6b5a47]">{neededText} 기운을 직접 가진 인물은 없지만, 그 기운을 낳아 주는(상생) 인물이 있어요.</p>
              <ul className="space-y-1.5">
                {root.ancestorSupports.slice(0, 4).map((m) => (
                  <li key={m.figure.id}>
                    <b>{m.figure.name}</b> <span className={cn(serif, 'text-[#8a7862]')}>{m.figure.nameHanja}</span>
                    {' — '}{m.chars.map(charLabel).join(', ')} → {el(m.element)}→{el(GENERATES[m.element])}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-[#6b5a47]">이 본관 인물들의 이름에서는 {neededText} 기운을 찾지 못했어요.</p>
          )
        ) : (
          <ul className="space-y-1.5">
            {root.ancestorFills.slice(0, 4).map((m) => (
              <li key={m.figure.id}>
                <b>{m.figure.name}</b> <span className={cn(serif, 'text-[#8a7862]')}>{m.figure.nameHanja}</span>
                {' — '}{m.chars.map(charLabel).join(', ')} → {el(m.element)}
              </li>
            ))}
          </ul>
        )}
        {root.sameZodiac.length > 0 && (
          <p className="border-t border-[#e3d8c4] pt-2">
            나와 같은 <b>{root.zodiac}띠</b>: {root.sameZodiac.map((f) => `${f.name}(${f.birthYear})`).join(', ')}
          </p>
        )}
      </div>

      {saju.warnings.map((w) => (
        <p key={w} className="flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" /> {w}
        </p>
      ))}
      <p className="text-[11px] leading-relaxed text-[#8a7862]">
        재미로 보는 콘텐츠예요. 오행은 천간·지지 8글자(시간 모르면 6글자)만 세었고, 신강·신약·용신 같은 명리 해석은 하지 않았어요.
        이름 오행은 뜻이 분명한 부수(물 水, 나무 木 등)만 판정하며 작명소 기준과 다를 수 있어요. 인물 띠는 출생 연도로 어림한 값이고,
        친일반민족행위자는 매칭에서 제외했어요.
      </p>
    </motion.section>
  )
}
