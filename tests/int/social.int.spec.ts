import { afterEach, describe, expect, it } from 'vitest'

import {
  INSTAGRAM_POST_MAX_SECONDS,
  postEligibility,
} from '@/lib/marketing/instagram'
import { channelConfigured, channelsConfigured } from '@/lib/marketing/channels'

const originalEnv = { ...process.env }

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnv)) delete process.env[key]
  }
  Object.assign(process.env, originalEnv)
})

describe('Instagram post checks', () => {
  it('accepts public HTTPS image and Reels URLs', () => {
    expect(
      postEligibility({
        mediaUrl: 'https://tbmgroup.ir/media/cover.jpg',
        mediaType: 'image',
        width: 1080,
        height: 1080,
      }),
    ).toEqual({ eligible: true, reasons: [] })

    expect(
      postEligibility({
        mediaUrl: 'https://tbmgroup.ir/media/video.mp4',
        mediaType: 'video',
        duration: INSTAGRAM_POST_MAX_SECONDS,
      }),
    ).toEqual({ eligible: true, reasons: [] })
  })

  it('rejects non-public URLs, long videos and out-of-range image ratios', () => {
    expect(
      postEligibility({
        mediaUrl: 'http://localhost:3000/media/cover.jpg',
        mediaType: 'image',
      }).reasons,
    ).toContain('video_not_public')

    expect(
      postEligibility({
        mediaUrl: 'https://tbmgroup.ir/media/video.mp4',
        mediaType: 'video',
        duration: INSTAGRAM_POST_MAX_SECONDS + 1,
      }).reasons,
    ).toContain('too_long')

    expect(
      postEligibility({
        mediaUrl: 'https://tbmgroup.ir/media/cover.jpg',
        mediaType: 'image',
        width: 500,
        height: 1000,
      }).reasons,
    ).toContain('bad_aspect_ratio')
  })
})

describe('channel configuration', () => {
  it('keeps channels disabled without credentials and enables them when complete', () => {
    delete process.env.RUBIKA_BOT_TOKEN
    delete process.env.RUBIKA_CHANNEL_ID
    delete process.env.BALE_BOT_TOKEN
    delete process.env.BALE_CHANNEL_ID
    delete process.env.EITAA_API_TOKEN
    delete process.env.EITAA_CHANNEL_ID
    delete process.env.WHATSAPP_ACCESS_TOKEN
    delete process.env.WHATSAPP_PHONE_NUMBER_ID
    delete process.env.WHATSAPP_RECIPIENTS

    expect(channelsConfigured()).toEqual({
      rubika: false,
      bale: false,
      eitaa: false,
      whatsapp: false,
    })

    process.env.RUBIKA_BOT_TOKEN = 'token'
    process.env.RUBIKA_CHANNEL_ID = 'channel'
    process.env.BALE_BOT_TOKEN = 'token'
    process.env.BALE_CHANNEL_ID = '@channel'
    process.env.EITAA_API_TOKEN = 'token'
    process.env.EITAA_CHANNEL_ID = 'channel'
    process.env.WHATSAPP_ACCESS_TOKEN = 'token'
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123'
    process.env.WHATSAPP_RECIPIENTS = '989120000000, 989130000000'

    expect(channelConfigured('rubika')).toBe(true)
    expect(channelConfigured('bale')).toBe(true)
    expect(channelConfigured('eitaa')).toBe(true)
    expect(channelConfigured('whatsapp')).toBe(true)

    process.env.WHATSAPP_RECIPIENTS = ' '
    expect(channelConfigured('whatsapp')).toBe(false)
  })
})
