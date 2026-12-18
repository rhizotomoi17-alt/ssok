// 천간·지지·오행 기본 표
import type { Element } from '@/lib/jokbo/types'

export const ELEMENTS: Element[] = ['木', '火', '土', '金', '水']

export const ELEMENT_INFO: Record<Element, { hangul: string; color: string; keyword: string }> = {
  木: { hangul: '목', color: '#3f7d4e', keyword: '성장·시작' },
  火: { hangul: '화', color: '#c2412d', keyword: '열정·표현' },
  土: { hangul: '토', color: '#a87b2f', keyword: '안정·중재' },
  金: { hangul: '금', color: '#7a7f87', keyword: '결단·원칙' },
  水: { hangul: '수', color: '#2f5d8a', keyword: '지혜·유연' },
}

// 상생: 木→火→土→金→水→木
export const GENERATES: Record<Element, Element> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }

const STEMS = '甲乙丙丁戊己庚辛壬癸'
const STEMS_KO = '갑을병정무기경신임계'
const STEM_EL: Element[] = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水']

const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
const BRANCHES_KO = '자축인묘진사오미신유술해'
const BRANCH_EL: Element[] = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水']
export const ZODIAC = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지']

export interface Pillar {
  hanja: string // 예: 甲子
  hangul: string // 예: 갑자
  stemElement: Element
  branchElement: Element
  branchIndex: number
}

export function pillar(ganji: string): Pillar {
  const s = STEMS.indexOf(ganji[0])
  const b = BRANCHES.indexOf(ganji[1])
  if (s < 0 || b < 0) throw new Error(`invalid ganji: ${ganji}`)
  return {
    hanja: ganji,
    hangul: STEMS_KO[s] + BRANCHES_KO[b],
    stemElement: STEM_EL[s],
    branchElement: BRANCH_EL[b],
    branchIndex: b,
  }
}

/** 해당 연도 대부분(입춘 이후)의 연주. 생일을 모르는 역사 인물용 근사치 */
export function yearPillarApprox(year: number): Pillar {
  const i = (((year - 4) % 60) + 60) % 60
  return pillar(STEMS[i % 10] + BRANCHES[i % 12])
}
