// lunar-javascript(MIT)는 타입을 제공하지 않는다. 사용하는 부분만 선언.
declare module 'lunar-javascript' {
  interface EightChar {
    setSect(sect: 1 | 2): void
    getYear(): string
    getMonth(): string
    getDay(): string
    getTime(): string
  }
  interface Lunar {
    getEightChar(): EightChar
    getSolar(): Solar
  }
  interface Solar {
    getYear(): number
    getMonth(): number
    getDay(): number
    getLunar(): Lunar
  }
  export const Solar: {
    fromYmdHms(y: number, m: number, d: number, h: number, mi: number, s: number): Solar
    fromYmd(y: number, m: number, d: number): Solar
  }
  export const Lunar: {
    // 윤달은 음수 월
    fromYmd(y: number, m: number, d: number): Lunar
  }
}
