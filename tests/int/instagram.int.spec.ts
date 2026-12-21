import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  INSTAGRAM_STORY_MAX_SECONDS,
  checkPublicVideoUrl,
  storyEligibility,
} from '@/lib/marketing/instagram'

const originalServerUrl = process.env.NEXT_PUBLIC_SERVER_URL

beforeEach(() => {
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://tbmgroup.ir'
})

afterEach(() => {
  if (originalServerUrl === undefined) Reflect.deleteProperty(process.env, 'NEXT_PUBLIC_SERVER_URL')
  else process.env.NEXT_PUBLIC_SERVER_URL = originalServerUrl
})

describe('Instagram story video checks', () => {
  it('accepts public HTTPS URLs', () => {
    const result = checkPublicVideoUrl('https://tbmgroup.ir/media/video.mp4')
    expect(result.ok).toBe(true)
  })

  it('rejects insecure, local and malformed URLs', () => {
    expect(checkPublicVideoUrl('http://tbmgroup.ir/media/video.mp4')).toEqual({
      ok: false,
      reason: 'not_https',
    })
    expect(checkPublicVideoUrl('https://localhost:3000/media/video.mp4')).toEqual({
      ok: false,
      reason: 'local',
    })
    expect(checkPublicVideoUrl('https://127.0.0.1/video.mp4')).toEqual({ ok: false, reason: 'local' })
    expect(checkPublicVideoUrl('not-a-url')).toEqual({ ok: false, reason: 'invalid' })
    expect(checkPublicVideoUrl('')).toEqual({ ok: false, reason: 'missing' })
  })

  it('flags videos that Instagram would reject', () => {
    expect(
      storyEligibility({
        videoUrl: 'https://tbmgroup.ir/media/video.mp4',
        duration: INSTAGRAM_STORY_MAX_SECONDS,
        aspectRatio: '9:16',
      }),
    ).toEqual({ eligible: true, reasons: [] })

    expect(
      storyEligibility({
        videoUrl: 'https://tbmgroup.ir/media/video.mp4',
        duration: INSTAGRAM_STORY_MAX_SECONDS + 1,
        aspectRatio: '9:16',
      }).reasons,
    ).toContain('too_long')

    expect(
      storyEligibility({
        videoUrl: 'http://tbmgroup.ir/media/video.mp4',
        duration: 30,
        aspectRatio: '16:9',
      }).reasons,
    ).toEqual(expect.arrayContaining(['video_not_public', 'not_vertical']))

    expect(storyEligibility({ duration: 30 }).reasons).toContain('missing_video')
  })
})
