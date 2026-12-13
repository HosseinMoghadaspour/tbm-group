import { describe, expect, it } from 'vitest'

import { normalizePhoneKey, toDialablePhone } from '@/lib/integrations/telefonchi'

describe('Telefonchi phone matching', () => {
  it('normalizes Iranian mobile formats to 10 digits', () => {
    expect(normalizePhoneKey('09121112233')).toBe('9121112233')
    expect(normalizePhoneKey('+98 912 111 2233')).toBe('9121112233')
    expect(normalizePhoneKey('00989121112233')).toBe('9121112233')
    expect(normalizePhoneKey('9121112233')).toBe('9121112233')
  })

  it('converts Persian and Arabic digits', () => {
    expect(normalizePhoneKey('۰۹۱۲۱۱۱۲۲۳۳')).toBe('9121112233')
    expect(normalizePhoneKey('٠٩١٢١١١٢٢٣٣')).toBe('9121112233')
  })

  it('keeps short or empty values safe', () => {
    expect(normalizePhoneKey('')).toBe('')
    expect(normalizePhoneKey(null)).toBe('')
    expect(normalizePhoneKey('12345')).toBe('12345')
  })
})

describe('Telefonchi click-to-call destination', () => {
  it('converts stored lead formats to the number Telefonchi expects', () => {
    expect(toDialablePhone('09121112233')).toBe('09121112233')
    expect(toDialablePhone('+98 912 111 2233')).toBe('09121112233')
    expect(toDialablePhone('00989121112233')).toBe('09121112233')
    expect(toDialablePhone('9121112233')).toBe('09121112233')
    expect(toDialablePhone('۰۹۱۲۱۱۱۲۲۳۳')).toBe('09121112233')
    expect(toDialablePhone('02188700280')).toBe('02188700280')
    expect(toDialablePhone('+98 21 8870 0280')).toBe('02188700280')
    expect(toDialablePhone('982188700280')).toBe('02188700280')
    expect(toDialablePhone('')).toBe('')
  })
})
