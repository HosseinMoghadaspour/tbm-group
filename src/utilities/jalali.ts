/**
 * Jalaali (Shamsi) calendar helpers used by the admin panel.
 * The conversion algorithm follows the well-known jalaali-js implementation.
 */

const div = (a: number, b: number): number => Math.trunc(a / b)
const mod = (a: number, b: number): number => a - Math.trunc(a / b) * b

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324,
  2394, 2456, 3178,
]

const jalCal = (jy: number, withoutLeap = false) => {
  const gy = jy + 621
  let leapJ = -14
  let jp = BREAKS[0]
  let jump = 0
  let jm = 0

  if (jy < jp || jy >= BREAKS[BREAKS.length - 1]) {
    throw new RangeError('Invalid Jalaali year: ' + jy)
  }

  for (let i = 1; i < BREAKS.length; i += 1) {
    jm = BREAKS[i]
    jump = jm - jp
    if (jy < jm) break
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4)
    jp = jm
  }

  let n = jy - jp
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG

  if (withoutLeap) return { gy, march }

  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
  let leap = mod(mod(n + 1, 33) - 1, 4)
  if (leap === -1) leap = 4

  return { leap, gy, march }
}

const g2d = (gy: number, gm: number, gd: number): number => {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752
  return d
}

const d2g = (jdn: number) => {
  let j = 4 * jdn + 139361631
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
  const i = div(mod(j, 1461), 4) * 5 + 308
  const gd = div(mod(i, 153), 5) + 1
  const gm = mod(div(i, 153), 12) + 1
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6)
  return { gy, gm, gd }
}

const j2d = (jy: number, jm: number, jd: number): number => {
  const r = jalCal(jy, true)
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1
}

const d2j = (jdn: number) => {
  const gy = d2g(jdn).gy
  let jy = gy - 621
  const r = jalCal(jy, false)
  const jdn1f = g2d(gy, 3, r.march)
  let k = jdn - jdn1f

  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }
    }
    k -= 186
  } else {
    jy -= 1
    k += 179
    if (r.leap === 1) k += 1
  }

  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 }
}

export const toJalaali = (gy: number, gm: number, gd: number) => d2j(g2d(gy, gm, gd))
export const toGregorian = (jy: number, jm: number, jd: number) => d2g(j2d(jy, jm, jd))

export const isLeapJalaaliYear = (jy: number): boolean => jalCal(jy, false).leap === 0

export const jalaaliMonthLength = (jy: number, jm: number): number => {
  if (jm <= 6) return 31
  if (jm <= 11) return 30
  return isLeapJalaaliYear(jy) ? 30 : 29
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export const normalizeDigits = (value: string): string =>
  value
    .replace(/[۰-۹]/g, (char) => String(PERSIAN_DIGITS.indexOf(char)))
    .replace(/[٠-٩]/g, (char) => String(ARABIC_DIGITS.indexOf(char)))

export const toPersianDigits = (value: string): string =>
  value.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] || digit)

const pad2 = (value: number): string => String(value).padStart(2, '0')

export type JalaliDateParts = { jy: number; jm: number; jd: number }
export type JalaliTimeParts = { hh: number; mm: number }

export const dateToJalaliParts = (date: Date): JalaliDateParts =>
  toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate())

export const parseJalaliDateInput = (value: string): JalaliDateParts | null => {
  const normalized = normalizeDigits(String(value || '')).trim()
  const match = normalized.match(/^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/)
  if (!match) return null

  const jy = Number(match[1])
  const jm = Number(match[2])
  const jd = Number(match[3])
  if (!Number.isInteger(jy) || jy < 1200 || jy > 1600) return null
  if (jm < 1 || jm > 12) return null
  if (jd < 1 || jd > jalaaliMonthLength(jy, jm)) return null

  try {
    const g = toGregorian(jy, jm, jd)
    const back = toJalaali(g.gy, g.gm, g.gd)
    if (back.jy !== jy || back.jm !== jm || back.jd !== jd) return null
  } catch {
    return null
  }

  return { jy, jm, jd }
}

export const parseJalaliTimeInput = (value: string): JalaliTimeParts | null => {
  const normalized = normalizeDigits(String(value || '')).trim()
  const match = normalized.match(/^(\d{1,2}):(\d{1,2})$/)
  if (!match) return null
  const hh = Number(match[1])
  const mm = Number(match[2])
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null
  return { hh, mm }
}

export const formatJalaliDate = (
  value: string | Date | null | undefined,
  options: { includeTime?: boolean; persianDigits?: boolean } = {},
): string => {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const parts = dateToJalaliParts(date)
  const datePart = `${parts.jy}/${pad2(parts.jm)}/${pad2(parts.jd)}`
  const result = options.includeTime
    ? `${datePart} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`
    : datePart

  return options.persianDigits === false ? result : toPersianDigits(result)
}

export const isoToJalaliInput = (
  value: string | null | undefined,
): { date: string; time: string } => {
  if (!value) return { date: '', time: '' }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { date: '', time: '' }
  const parts = dateToJalaliParts(date)
  return {
    date: `${parts.jy}/${pad2(parts.jm)}/${pad2(parts.jd)}`,
    time: `${pad2(date.getHours())}:${pad2(date.getMinutes())}`,
  }
}

export const jalaliInputToIso = (
  dateText: string,
  timeText: string,
  options: { includeTime?: boolean } = {},
): string | null => {
  const dateParts = parseJalaliDateInput(dateText)
  if (!dateParts) return null

  const includeTime = options.includeTime !== false
  const timeParts = includeTime ? parseJalaliTimeInput(timeText || '00:00') : { hh: 12, mm: 0 }
  if (!timeParts) return null

  try {
    const g = toGregorian(dateParts.jy, dateParts.jm, dateParts.jd)
    const date = new Date(g.gy, g.gm - 1, g.gd, timeParts.hh, timeParts.mm, 0, 0)
    return Number.isNaN(date.getTime()) ? null : date.toISOString()
  } catch {
    return null
  }
}
