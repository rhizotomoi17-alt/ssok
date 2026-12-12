// 이름 한자의 부수(部首) 오행.
//
// 성명학의 "자원오행"은 학파마다 기준이 달라(변형 부수, 구성 요소 등) 정답표가 없다.
// 여기서는 논쟁이 적은 방식만 쓴다: 강희자전 부수 자체가 오행을 뜻하는 경우(물 水, 나무 木 …)만 판정하고,
// 나머지 부수는 "중립"으로 둔다. 근거(부수)를 화면에 그대로 보여 준다.
import radicalStroke from 'unicode-han-radical-stroke'
import type { Element } from '@/lib/jokbo/types'

const RADICAL_ELEMENT: Record<number, { element: Element; meaning: string }> = {
  75: { element: '木', meaning: '나무' },
  118: { element: '木', meaning: '대나무' },
  140: { element: '木', meaning: '풀' },
  115: { element: '木', meaning: '벼' },
  119: { element: '木', meaning: '쌀' },
  120: { element: '木', meaning: '실' },
  97: { element: '木', meaning: '오이' },
  199: { element: '木', meaning: '보리' },
  200: { element: '木', meaning: '삼' },
  86: { element: '火', meaning: '불' },
  72: { element: '火', meaning: '해' },
  155: { element: '火', meaning: '붉음' },
  61: { element: '火', meaning: '마음' },
  32: { element: '土', meaning: '흙' },
  46: { element: '土', meaning: '산' },
  102: { element: '土', meaning: '밭' },
  170: { element: '土', meaning: '언덕' },
  166: { element: '土', meaning: '마을' },
  167: { element: '金', meaning: '쇠' },
  96: { element: '金', meaning: '구슬' },
  112: { element: '金', meaning: '돌' },
  18: { element: '金', meaning: '칼' },
  62: { element: '金', meaning: '창' },
  69: { element: '金', meaning: '도끼' },
  154: { element: '金', meaning: '재물' },
  85: { element: '水', meaning: '물' },
  173: { element: '水', meaning: '비' },
  15: { element: '水', meaning: '얼음' },
  47: { element: '水', meaning: '내' },
  195: { element: '水', meaning: '물고기' },
}

export interface CharElement {
  char: string
  radical: string | null // 부수 글자 (예: 水)
  meaning: string | null
  element: Element | null // null = 중립
}

export function charElement(char: string): CharElement {
  const cp = char.codePointAt(0)!
  const rs = radicalStroke(cp)
  if (!rs) return { char, radical: null, meaning: null, element: null }
  const radChar = radicalStroke.getRadicalCharacter(rs.radical)
  const radical = (radChar && radicalStroke.getEquivalentIdeograph(radChar.codePointAt(0)!)) ?? radChar ?? null
  const hit = RADICAL_ELEMENT[rs.radical]
  return { char, radical, meaning: hit?.meaning ?? null, element: hit?.element ?? null }
}

/** 한자 문자열의 글자별 부수 오행 (한자가 아닌 글자는 무시) */
export function nameElements(hanja: string): CharElement[] {
  return Array.from(hanja)
    .filter((c) => /\p{Script=Han}/u.test(c))
    .map(charElement)
}
