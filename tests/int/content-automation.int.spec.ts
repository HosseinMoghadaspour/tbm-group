import { inflateRawSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { calculateNextContentRun, isValidRunTime, isValidTimeZone } from '@/lib/content-automation/schedule'
import { createPresentation } from '@/lib/content-automation/presentation'

describe('AI content automation scheduling', () => {
  it('calculates a daily run using the plan timezone rather than the server timezone', () => {
    const result = calculateNextContentRun(
      { frequency: 'daily', runTime: '09:30', timeZone: 'Asia/Baku' },
      new Date('2026-12-07T04:00:00.000Z'),
    )

    expect(result.toISOString()).toBe('2026-12-07T05:30:00.000Z')
  })

  it('moves a daily run to the next local day after the scheduled time has passed', () => {
    const result = calculateNextContentRun(
      { frequency: 'daily', runTime: '09:30', timeZone: 'Asia/Baku' },
      new Date('2026-12-07T06:00:00.000Z'),
    )

    expect(result.toISOString()).toBe('2026-12-08T05:30:00.000Z')
  })

  it('skips Saturday and Sunday for weekday schedules', () => {
    const result = calculateNextContentRun(
      { frequency: 'weekdays', runTime: '09:30', timeZone: 'Asia/Baku' },
      new Date('2026-12-12T04:00:00.000Z'),
    )

    expect(result.toISOString()).toBe('2026-12-14T05:30:00.000Z')
  })

  it('honors selected weekdays in a weekly schedule', () => {
    const result = calculateNextContentRun(
      { frequency: 'weekly', runTime: '09:30', timeZone: 'Asia/Baku', daysOfWeek: ['3', '6'] },
      new Date('2026-12-08T06:00:00.000Z'),
    )

    expect(result.toISOString()).toBe('2026-12-09T05:30:00.000Z')
  })

  it('schedules a monthly run on the requested calendar day', () => {
    const result = calculateNextContentRun(
      { frequency: 'monthly', runTime: '09:30', timeZone: 'Asia/Baku', dayOfMonth: 15 },
      new Date('2026-12-07T04:00:00.000Z'),
    )

    expect(result.toISOString()).toBe('2026-12-15T05:30:00.000Z')
  })

  it('clamps a monthly day that does not exist to the last day of that month', () => {
    const result = calculateNextContentRun(
      { frequency: 'monthly', runTime: '09:30', timeZone: 'Asia/Baku', dayOfMonth: 31 },
      new Date('2026-02-01T04:00:00.000Z'),
    )

    expect(result.toISOString()).toBe('2026-02-28T05:30:00.000Z')
  })

  it('validates run time and IANA timezone settings', () => {
    expect(isValidRunTime('09:30')).toBe(true)
    expect(isValidRunTime('24:00')).toBe(false)
    expect(isValidRunTime('9:30')).toBe(false)
    expect(isValidTimeZone('Asia/Baku')).toBe(true)
    expect(isValidTimeZone('Not/A-Timezone')).toBe(false)
  })
})

function readZipEntries(zip: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>()
  let offset = 0

  while (offset + 30 <= zip.byteLength && zip.readUInt32LE(offset) === 0x04034b50) {
    const method = zip.readUInt16LE(offset + 8)
    const compressedSize = zip.readUInt32LE(offset + 18)
    const fileNameLength = zip.readUInt16LE(offset + 26)
    const extraLength = zip.readUInt16LE(offset + 28)
    const nameStart = offset + 30
    const dataStart = nameStart + fileNameLength + extraLength
    const dataEnd = dataStart + compressedSize
    const name = zip.subarray(nameStart, nameStart + fileNameLength).toString('utf8')
    const compressed = zip.subarray(dataStart, dataEnd)

    if (method !== 8) throw new Error('Unexpected ZIP compression method.')
    entries.set(name, inflateRawSync(compressed))
    offset = dataEnd
  }

  return entries
}

describe('AI content presentation generation', () => {
  it('creates an editable 16:9 PowerPoint package with the selected locale', () => {
    const pptx = createPresentation([
      { title: 'راهنمای برق صنعتی', subtitle: 'معرفی موضوع', bullets: ['نکته نخست', 'نکته دوم'], notes: 'یادداشت ارائه' },
      { title: 'جمع‌بندی', bullets: ['مرور نکات', 'گام بعدی'] },
    ], 'fa')

    expect(pptx.subarray(0, 2).toString()).toBe('PK')
    expect(pptx.byteLength).toBeGreaterThan(1000)

    const entries = readZipEntries(pptx)
    expect(entries.has('[Content_Types].xml')).toBe(true)
    expect(entries.has('ppt/presentation.xml')).toBe(true)
    expect(entries.has('ppt/slides/slide1.xml')).toBe(true)
    expect(entries.has('ppt/slides/slide2.xml')).toBe(true)
    expect(entries.get('ppt/presentation.xml')?.toString()).toContain('cx="12192000" cy="6858000"')
    expect(entries.get('ppt/slides/slide1.xml')?.toString()).toContain('راهنمای برق صنعتی')
  })
})
