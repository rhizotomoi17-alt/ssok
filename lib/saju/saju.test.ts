import assert from 'node:assert/strict'
import { test } from 'node:test'
import { figures as FIGURES, figures } from '@/lib/jokbo/data'
import { yearPillarApprox } from './ganji'
import { charElement, nameElements } from './name'
import { buildRootSaju } from './root'
import { computeSaju } from './saju'

const solar = (year: number, month: number, day: number, hour: number | null = null, minute = 0) =>
  computeSaju({ year, month, day, calendar: 'solar', hour, minute })

const p = (s: ReturnType<typeof solar>) =>
  [s.pillars.year.hanja, s.pillars.month.hanja, s.pillars.day.hanja, s.pillars.hour?.hanja ?? '-'].join(' ')

test('알려진 일진: 2024-01-01 甲子일, 2000-01-01 戊午일, 1990-01-01', () => {
  assert.equal(p(solar(2024, 1, 1, 12)), '癸卯 甲子 甲子 庚午')
  assert.equal(solar(2000, 1, 1).pillars.day.hanja, '戊午')
})

test('입춘(2024-02-04 17:27 KST) 경계에서 연주·월주가 바뀐다', () => {
  const before = solar(2024, 2, 4, 17, 26)
  const after = solar(2024, 2, 4, 17, 28)
  assert.equal(before.pillars.year.hanja, '癸卯')
  assert.equal(before.pillars.month.hanja, '乙丑')
  assert.equal(after.pillars.year.hanja, '甲辰')
  assert.equal(after.pillars.month.hanja, '丙寅')
})

test('자시: KST 23:30 이후는 다음 날 일주', () => {
  assert.equal(p(solar(2024, 1, 1, 23, 20)), '癸卯 甲子 甲子 乙亥')
  assert.equal(p(solar(2024, 1, 1, 23, 40)), '癸卯 甲子 乙丑 丙子')
})

test('1988년 서머타임 기간은 1시간 당겨 계산한다', () => {
  // 1988-07-01 12:00 KDT = 11:00 KST → 지방시 10:30 → 巳시
  assert.equal(solar(1988, 7, 1, 12).pillars.hour!.hanja[1], '巳')
  // 서머타임 밖(1988-11-01 12:00)은 午시
  assert.equal(solar(1988, 11, 1, 12).pillars.hour!.hanja[1], '午')
})

test('음력 2024-01-01 = 양력 2024-02-10', () => {
  const s = computeSaju({ year: 2024, month: 1, day: 1, calendar: 'lunar' })
  assert.deepEqual(s.solarDate, { year: 2024, month: 2, day: 10 })
})

test('없는 날짜·범위 밖 연도는 거부', () => {
  assert.throws(() => solar(2023, 2, 29))
  assert.throws(() => solar(1800, 1, 1))
  assert.throws(() => computeSaju({ year: 2024, month: 3, day: 1, calendar: 'lunar', leapMonth: true }))
})

test('시간 모름: 시주 없음, 6글자, 절입일이면 경고', () => {
  const s = solar(2024, 2, 4)
  assert.equal(s.pillars.hour, null)
  assert.equal(Object.values(s.counts).reduce((a, b) => a + b, 0), 6)
  assert.ok(s.warnings.some((w) => w.includes('절기')))
  assert.equal(solar(2024, 1, 10).warnings.length, 0)
})

test('오행 집계와 부족한 기운', () => {
  const s = solar(2024, 1, 1, 12) // 癸卯 甲子 甲子 庚午
  assert.deepEqual(s.counts, { 木: 3, 火: 1, 土: 0, 金: 1, 水: 3 })
  assert.deepEqual(s.lacking, ['土'])
  assert.equal(s.dayMaster, '木')
})

test('연주 근사: 1879 己卯 (안중근 출생 연도)', () => {
  assert.equal(yearPillarApprox(1879).hanja, '己卯')
  assert.equal(yearPillarApprox(2024).hanja, '甲辰')
})

test('이름 부수 오행: 의미가 분명한 부수만 판정', () => {
  assert.equal(charElement('浚').element, '水')
  assert.equal(charElement('浚').radical, '水')
  assert.equal(charElement('瑞').element, '金')
  assert.equal(charElement('根').element, '木')
  assert.equal(charElement('敏').element, null)
  assert.deepEqual(nameElements('민준'), [])
})

test('뿌리 사주: 부족한 기운을 이름·가문 인물이 채우는지, 친일 인물 제외', () => {
  const s = solar(2024, 1, 1, 12) // 土 부족
  const clan = FIGURES.filter((f) => f.clanId === 3) // 우봉 이씨 (이완용 포함)
  const r = buildRootSaju(s, '坤', clan)
  assert.equal(r.archetype.name, '큰 나무')
  assert.deepEqual(r.needed, ['土'])
  assert.equal(r.neededIsLacking, true)
  assert.deepEqual(r.nameFills.map((c) => c.char), ['坤'])
  for (const m of [...r.ancestorFills.map((a) => a.figure), ...r.sameZodiac]) {
    assert.notEqual(m.category, 'collaborator')
  }
})

test('뿌리 사주: 가문 인물 이름에서 水 기운 찾기 (은진 송씨 송준길 浚)', () => {
  const s = solar(1990, 6, 15, 14)
  const fake = { ...s, lacking: ['水' as const], counts: { ...s.counts, 水: 0 } }
  const r = buildRootSaju(fake, null, FIGURES.filter((f) => f.clanId === 7))
  assert.ok(r.ancestorFills.some((a) => a.figure.name === '송준길' && a.element === '水'))
})

test('뿌리 사주: 직접 가진 인물이 없으면 상생 인물로 보조 (土 부족 → 火 이름의 송시열 時烈)', () => {
  const s = solar(2024, 1, 1, 12) // 土 부족
  const r = buildRootSaju(s, null, figures.filter((f) => f.clanId === 7))
  assert.equal(r.ancestorFills.length, 0)
  assert.ok(r.ancestorSupports.some((a) => a.figure.name === '송시열' && a.element === '火'))
  assert.ok(r.ancestorSupports.every((a) => a.figure.category !== 'collaborator'))
})
