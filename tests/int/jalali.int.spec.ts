import { describe, expect, it } from 'vitest'

import {
  formatJalaliDate,
  isoToJalaliInput,
  jalaliInputToIso,
  parseJalaliDateInput,
  parseJalaliTimeInput,
  toGregorian,
  toJalaali,
} from '@/utilities/jalali'

describe('Shamsi (Jalali) calendar helpers', () => {
  it('converts known Gregorian and Jalali dates accurately', () => {
    expect(toJalaali(2026, 12, 23)).toEqual({ jy: 1405, jm: 10, jd: 2 })
    expect(toJalaali(2024, 3, 20)).toEqual({ jy: 1403, jm: 1, jd: 1 })
    expect(toJalaali(2025, 3, 20)).toEqual({ jy: 1403, jm: 12, jd: 30 })
    expect(toJalaali(2025, 3, 21)).toEqual({ jy: 1404, jm: 1, jd: 1 })
    expect(toGregorian(1405, 10, 2)).toEqual({ gy: 2026, gm: 12, gd: 23 })
    expect(toGregorian(1403, 12, 30)).toEqual({ gy: 2025, gm: 3, gd: 20 })
  })

  it('parses only valid Jalali dates and times', () => {
    expect(parseJalaliDateInput('۱۴۰۵/۱۰/۰۲')).toEqual({ jy: 1405, jm: 10, jd: 2 })
    expect(parseJalaliDateInput('1403-12-30')).toEqual({ jy: 1403, jm: 12, jd: 30 })
    expect(parseJalaliDateInput('1404/12/30')).toBeNull()
    expect(parseJalaliDateInput('1405/13/01')).toBeNull()
    expect(parseJalaliDateInput('2026-12-23')).toBeNull()
    expect(parseJalaliTimeInput('9:5')).toEqual({ hh: 9, mm: 5 })
    expect(parseJalaliTimeInput('۲۳:۵۹')).toEqual({ hh: 23, mm: 59 })
    expect(parseJalaliTimeInput('24:00')).toBeNull()
  })

  it('round-trips ISO values through Jalali inputs', () => {
    const iso = jalaliInputToIso('1405/10/02', '15:30', { includeTime: true })
    expect(iso).toBeTruthy()
    expect(isoToJalaliInput(iso)).toEqual({ date: '1405/10/02', time: '15:30' })
    expect(jalaliInputToIso('1404/12/30', '10:00', { includeTime: true })).toBeNull()
    expect(jalaliInputToIso('', '10:00', { includeTime: true })).toBeNull()
  })

  it('formats admin display values with Persian digits', () => {
    const date = new Date(2026, 11, 23, 15, 30)
    expect(formatJalaliDate(date, { includeTime: true })).toBe('۱۴۰۵/۱۰/۰۲ ۱۵:۳۰')
    expect(formatJalaliDate(date, { includeTime: false, persianDigits: false })).toBe('1405/10/02')
    expect(formatJalaliDate('invalid')).toBe('')
  })
})
