import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { get as getPrivateBlob, put as putPrivateBlob } from '@vercel/blob'
import type { Payload } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { calculateNextContentRun, isValidRunTime, isValidTimeZone } from '@/lib/content-automation/schedule'
import { createPresentation } from '@/lib/content-automation/presentation'
import { buildCoverImageRequest } from '@/lib/content-automation/generator'

vi.mock('@vercel/blob', () => ({
  del: vi.fn(),
  get: vi.fn(),
  put: vi.fn(),
}))
import {
  PRIVATE_CONTENT_ASSET_DIRECTORY,
  publishPrivateContentAsset,
  resolvePrivateContentAssetPath,
  savePrivateContentAsset,
} from '@/lib/content-automation/publish-assets'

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

describe('AI cover image request', () => {
  it('uses a supported OpenAI image size and a real model fallback', () => {
    const request = buildCoverImageRequest('Industrial electrical panel')

    expect(request.size).toBe('1536x1024')
    expect(request.model).not.toContain('flare')
    expect(request.n).toBe(1)
    expect(request.prompt).toContain('No text')
  })
})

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


describe('Private AI content assets', () => {
  it('resolves private asset paths only inside the dedicated non-public directory', () => {
    expect(resolvePrivateContentAssetPath('tbm-private-test.pptx')).toBe(
      path.join(PRIVATE_CONTENT_ASSET_DIRECTORY, 'tbm-private-test.pptx'),
    )
    expect(() => resolvePrivateContentAssetPath('../public/secret.pptx')).toThrow()
    expect(() => resolvePrivateContentAssetPath('nested/secret.pptx')).toThrow()
    expect(() => resolvePrivateContentAssetPath('..')).toThrow()
  })

  it('stores generated AI bytes in the separate private Blob store and persists metadata only', async () => {
    const originalVercel = process.env.VERCEL
    const originalToken = process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN
    process.env.VERCEL = '1'
    process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN = 'test-private-storage-token'

    const putMock = vi.mocked(putPrivateBlob)
    putMock.mockResolvedValue({
      pathname: 'content-automation-assets/tbm-private-save-test.webp',
      url: 'https://private.blob.example/content-automation-assets/tbm-private-save-test.webp',
    } as never)
    const createMock = vi.fn().mockResolvedValue({
      id: 44,
      filename: 'tbm-private-save-test.webp',
      blobPathname: 'content-automation-assets/tbm-private-save-test.webp',
      assetType: 'cover',
    })
    const payload = {
      find: vi.fn().mockResolvedValue({ docs: [] }),
      create: createMock,
    } as unknown as Payload

    try {
      const result = await savePrivateContentAsset(payload, {
        filename: 'tbm-private-save-test.webp',
        alt: 'Private cover',
        assetType: 'cover',
        data: Buffer.from('private-image-bytes'),
        mimetype: 'image/webp',
      })

      expect(result.id).toBe(44)
      expect(putMock).toHaveBeenCalledWith(
        'content-automation-assets/tbm-private-save-test.webp',
        Buffer.from('private-image-bytes'),
        expect.objectContaining({
          access: 'private',
          token: 'test-private-storage-token',
          contentType: 'image/webp',
          addRandomSuffix: true,
        }),
      )
      const createArgs = createMock.mock.calls[0]?.[0] as {
        collection: string
        data: Record<string, unknown>
        file?: unknown
      }
      expect(createArgs.collection).toBe('content-automation-assets')
      expect(createArgs.data).toMatchObject({
        filename: 'tbm-private-save-test.webp',
        mimeType: 'image/webp',
        filesize: 19,
        blobPathname: 'content-automation-assets/tbm-private-save-test.webp',
      })
      expect(createArgs.file).toBeUndefined()
    } finally {
      if (originalVercel === undefined) Reflect.deleteProperty(process.env, 'VERCEL')
      else process.env.VERCEL = originalVercel
      if (originalToken === undefined) Reflect.deleteProperty(process.env, 'PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN')
      else process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN = originalToken
      putMock.mockReset()
    }
  })

  it('refuses to write a private AI asset to local ephemeral disk on Vercel when the private token is missing', async () => {
    const originalVercel = process.env.VERCEL
    const originalToken = process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN
    process.env.VERCEL = '1'
    Reflect.deleteProperty(process.env, 'PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN')

    try {
      const payload = {
        find: vi.fn(),
        create: vi.fn(),
      } as unknown as Payload
      await expect(
        savePrivateContentAsset(payload, {
          filename: 'must-not-write.webp',
          alt: 'Must not write',
          assetType: 'cover',
          data: Buffer.from('private'),
          mimetype: 'image/webp',
        }),
      ).rejects.toThrow('PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN is required on Vercel')
    } finally {
      if (originalVercel === undefined) Reflect.deleteProperty(process.env, 'VERCEL')
      else process.env.VERCEL = originalVercel
      if (originalToken === undefined) Reflect.deleteProperty(process.env, 'PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN')
      else process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN = originalToken
    }
  })

  it('copies a private presentation into public Media only when promotion is requested', async () => {
    const filename = 'tbm-private-promotion-test.pptx'
    const filePath = resolvePrivateContentAssetPath(filename)
    const fileBytes = Buffer.from('private-pptx-test-content')
    await mkdir(PRIVATE_CONTENT_ASSET_DIRECTORY, { recursive: true })
    await writeFile(filePath, fileBytes)

    const createMock = vi.fn().mockResolvedValue({ id: 721 })
    const payload = {
      findByID: vi.fn().mockResolvedValue({
        id: 41,
        filename,
        alt: 'Private test presentation',
        mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        assetType: 'presentation',
      }),
      find: vi.fn().mockResolvedValue({ docs: [] }),
      create: createMock,
    } as unknown as Payload

    try {
      const publicMediaId = await publishPrivateContentAsset(payload, 41, 'presentation')

      expect(publicMediaId).toBe(721)
      expect(createMock).toHaveBeenCalledOnce()
      const createArgs = createMock.mock.calls[0]?.[0] as {
        collection: string
        file: { name: string; data: Buffer; mimetype: string }
      }
      expect(createArgs.collection).toBe('media')
      expect(createArgs.file.name).toBe(filename)
      expect(createArgs.file.mimetype).toContain('presentation')
      expect(createArgs.file.data.equals(fileBytes)).toBe(true)
    } finally {
      await rm(filePath, { force: true })
    }
  })

  it('reads an unapproved asset from the private Blob store with its dedicated token', async () => {
    const filename = 'tbm-private-cloud-test.pptx'
    const pathname = 'content-automation-assets/' + filename
    const originalVercel = process.env.VERCEL
    const originalToken = process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN
    const fileBytes = Buffer.from('private-cloud-pptx')
    const getMock = vi.mocked(getPrivateBlob)
    getMock.mockResolvedValue({
      statusCode: 200,
      stream: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array(fileBytes))
          controller.close()
        },
      }),
      blob: { contentType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
    } as never)
    process.env.VERCEL = '1'
    process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN = 'test-private-storage-token'

    const createMock = vi.fn().mockResolvedValue({ id: 722 })
    const payload = {
      findByID: vi.fn().mockResolvedValue({
        id: 43,
        filename,
        blobPathname: pathname,
        alt: 'Private cloud presentation',
        mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        assetType: 'presentation',
      }),
      find: vi.fn().mockResolvedValue({ docs: [] }),
      create: createMock,
    } as unknown as Payload

    try {
      const publicMediaId = await publishPrivateContentAsset(payload, 43, 'presentation')

      expect(publicMediaId).toBe(722)
      expect(getMock).toHaveBeenCalledWith(pathname, {
        access: 'private',
        token: 'test-private-storage-token',
      })
      const createArgs = createMock.mock.calls[0]?.[0] as {
        collection: string
        file: { name: string; data: Buffer; mimetype: string }
      }
      expect(createArgs.collection).toBe('media')
      expect(createArgs.file.data.equals(fileBytes)).toBe(true)
    } finally {
      if (originalVercel === undefined) Reflect.deleteProperty(process.env, 'VERCEL')
      else process.env.VERCEL = originalVercel
      if (originalToken === undefined) Reflect.deleteProperty(process.env, 'PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN')
      else process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN = originalToken
      getMock.mockReset()
    }
  })

  it('rejects promotion when the private asset type does not match the requested purpose', async () => {
    const payload = {
      findByID: vi.fn().mockResolvedValue({
        id: 42,
        filename: 'cover.webp',
        assetType: 'cover',
      }),
      find: vi.fn(),
      create: vi.fn(),
    } as unknown as Payload

    await expect(publishPrivateContentAsset(payload, 42, 'presentation')).rejects.toThrow(
      'is not a presentation asset',
    )
  })
})
