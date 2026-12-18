// 뿌리 사주: 사주 × 이름 한자 × 가문 인물을 엮는다. "재미로 보는" 콘텐츠이며 운명 판정이 아니다.
import type { Element, HistoricalFigure } from '@/lib/jokbo/types'
import { ELEMENTS, GENERATES, yearPillarApprox, ZODIAC } from './ganji'
import { type CharElement, nameElements } from './name'
import type { Saju } from './saju'

// 일간(태어난 날의 천간) 10가지 상징
const ARCHETYPES: Record<string, { name: string; line: string }> = {
  甲: { name: '큰 나무', line: '곧게 위로 뻗는, 앞장서는 사람' },
  乙: { name: '들꽃', line: '어디서든 뿌리내리는 유연한 사람' },
  丙: { name: '태양', line: '주변을 환하게 만드는 사람' },
  丁: { name: '등불', line: '가까운 사람을 오래 비추는 사람' },
  戊: { name: '큰 산', line: '흔들리지 않고 버텨 주는 사람' },
  己: { name: '기름진 밭', line: '사람과 일을 키워 내는 사람' },
  庚: { name: '무쇠', line: '한번 정하면 밀고 나가는 사람' },
  辛: { name: '보석', line: '섬세하고 기준이 분명한 사람' },
  壬: { name: '큰 강', line: '넓게 품고 멀리 보는 사람' },
  癸: { name: '단비', line: '조용히 스며들어 살리는 사람' },
}

export interface FigureElementMatch {
  figure: HistoricalFigure
  chars: CharElement[] // 해당 기운을 가진 글자
  element: Element
}

export interface RootSaju {
  archetype: { stem: string; name: string; line: string; element: Element }
  needed: Element[] // 부족(0개)하거나, 없으면 가장 약한 기운
  neededIsLacking: boolean
  nameChars: CharElement[]
  nameFills: CharElement[] // 내 이름 중 needed를 채우는 글자
  nameSupports: CharElement[] // needed를 낳아 주는(상생) 글자
  ancestorFills: FigureElementMatch[]
  ancestorSupports: FigureElementMatch[] // needed를 낳아 주는(상생) 기운의 인물 — fills가 없을 때 보조
  sameZodiac: HistoricalFigure[]
  zodiac: string
}

/** 인물 이름 한자에서 성을 뺀 부분. 복성은 고려하지 않고 첫 글자를 성으로 본다. */
function givenName(hanja: string) {
  return Array.from(hanja).slice(1).join('')
}

/** selfGivenHanja: 성을 뺀 내 이름 한자 */
export function buildRootSaju(saju: Saju, selfGivenHanja: string | null, figures: HistoricalFigure[]): RootSaju {
  const stem = saju.pillars.day.hanja[0]
  const neededIsLacking = saju.lacking.length > 0
  const min = Math.min(...ELEMENTS.map((e) => saju.counts[e]))
  const needed = neededIsLacking ? saju.lacking : ELEMENTS.filter((e) => saju.counts[e] === min)

  const nameChars = selfGivenHanja ? nameElements(selfGivenHanja) : []
  const nameFills = nameChars.filter((c) => c.element && needed.includes(c.element))
  const nameSupports = nameChars.filter((c) => c.element && needed.includes(GENERATES[c.element]))

  // 친일반민족행위자는 "나와 닮은/나를 채워 주는 조상"으로 엮지 않는다.
  const eligible = figures.filter((f) => f.category !== 'collaborator')

  const ancestorFills: FigureElementMatch[] = []
  for (const f of eligible) {
    if (!f.nameHanja) continue
    const chars = nameElements(givenName(f.nameHanja))
    for (const el of needed) {
      const hit = chars.filter((c) => c.element === el)
      if (hit.length) {
        ancestorFills.push({ figure: f, chars: hit, element: el })
        break
      }
    }
  }

  const ancestorSupports: FigureElementMatch[] = []
  for (const f of eligible) {
    if (!f.nameHanja || ancestorFills.some((a) => a.figure.id === f.id)) continue
    const chars = nameElements(givenName(f.nameHanja)).filter((c) => c.element && needed.includes(GENERATES[c.element]))
    if (chars.length) ancestorSupports.push({ figure: f, chars, element: chars[0].element! })
  }

  const myBranch = saju.pillars.year.branchIndex
  const sameZodiac = eligible.filter((f) => f.birthYear != null && yearPillarApprox(f.birthYear).branchIndex === myBranch)

  return {
    archetype: { stem, ...ARCHETYPES[stem], element: saju.dayMaster },
    needed,
    neededIsLacking,
    nameChars,
    nameFills,
    nameSupports,
    ancestorFills,
    ancestorSupports,
    sameZodiac,
    zodiac: ZODIAC[myBranch],
  }
}
