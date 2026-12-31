import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  INSTAGRAM_POST_MAX_SECONDS,
  checkPublicVideoUrl,
  postEligibility,
} from '@/lib/marketing/instagram'
import {
  channelConfigured,
  channelMediaUrlAllowed,
  channelsConfigured,
} from '@/lib/marketing/channels'
import {
  TARGET_FIELD_BY_TARGET,
  isPublishTarget,
  targetEnabledForVideo,
} from '@/lib/marketing/targets'

const originalEnv = { ...process.env }

beforeEach(() => {
  process.env.NEXT_PUBLIC_SERVER_URL = 'https://tbmgroup.ir'
  delete process.env.SOCIAL_MEDIA_ALLOWED_HOSTS
})

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnv)) delete process.env[key]
  }
  Object.assign(process.env, originalEnv)
})

describe('public media URL validation', () => {
  it('accepts the site origin and public Vercel Blob URLs', () => {
    expect(checkPublicVideoUrl('https://tbmgroup.ir/media/video.mp4').ok).toBe(true)
    expect(
      checkPublicVideoUrl(
        'https://store-id.public.blob.vercel-storage.com/media/video.mp4',
      ).ok,
    ).toBe(true)
  })

  it('rejects private, insecure and lookalike Blob URLs', () => {
    expect(checkPublicVideoUrl('http://localhost:3000/media/video.mp4').ok).toBe(false)
    expect(
      checkPublicVideoUrl(
        'https://store-id.public.blob.vercel-storage.com.attacker.example/video.mp4',
      ).ok,
    ).toBe(false)
    expect(checkPublicVideoUrl('https://unknown-cdn.example/video.mp4').ok).toBe(false)
  })

  it('allows explicitly configured HTTPS CDN hosts', () => {
    process.env.SOCIAL_MEDIA_ALLOWED_HOSTS = 'cdn.example.com'
    expect(checkPublicVideoUrl('https://cdn.example.com/video.mp4').ok).toBe(true)
  })

  it('allows local media paths for channel uploads only when the server runs locally', () => {
    process.env.NEXT_PUBLIC_SERVER_URL = 'http://localhost:3000'
    expect(channelMediaUrlAllowed('http://localhost:3000/api/media/file/studio.mp4')).toBe(true)
    expect(channelMediaUrlAllowed('http://localhost:3000/media/studio.mp4')).toBe(true)
    expect(channelMediaUrlAllowed('/media/studio.mp4')).toBe(true)
    expect(channelMediaUrlAllowed('http://localhost:3000/other/studio.mp4')).toBe(false)
    expect(channelMediaUrlAllowed('http://localhost:3000/media/../.env')).toBe(false)
    expect(channelMediaUrlAllowed('http://localhost:3000/media/folder/studio.mp4')).toBe(false)

    process.env.NEXT_PUBLIC_SERVER_URL = 'https://tbmgroup.ir'
    expect(channelMediaUrlAllowed('http://localhost:3000/media/studio.mp4')).toBe(false)
    expect(channelMediaUrlAllowed('https://tbmgroup.ir/media/studio.mp4')).toBe(true)
  })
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
    delete process.env.TELEGRAM_BOT_TOKEN
    delete process.env.TELEGRAM_CHANNEL_ID
    delete process.env.TELEGRAM_CHAT_ID
    delete process.env.TELEGRAM_BUSINESS_CONNECTION_ID
    delete process.env.TELEGRAM_STORY_BUSINESS_CONNECTION_ID
    delete process.env.WHATSAPP_ACCESS_TOKEN
    delete process.env.WHATSAPP_PHONE_NUMBER_ID
    delete process.env.WHATSAPP_RECIPIENTS

    expect(channelsConfigured()).toEqual({
      rubika: false,
      bale: false,
      eitaa: false,
      telegram: false,
      'telegram-story': false,
      whatsapp: false,
    })

    process.env.RUBIKA_BOT_TOKEN = 'token'
    process.env.RUBIKA_CHANNEL_ID = 'channel'
    process.env.BALE_BOT_TOKEN = 'token'
    process.env.BALE_CHANNEL_ID = '@channel'
    process.env.EITAA_API_TOKEN = 'token'
    process.env.EITAA_CHANNEL_ID = 'channel1, channel2'
    process.env.TELEGRAM_BOT_TOKEN = 'token'
    process.env.TELEGRAM_CHANNEL_ID = '@channel'
    process.env.TELEGRAM_BUSINESS_CONNECTION_ID = 'business-connection'
    process.env.WHATSAPP_ACCESS_TOKEN = 'token'
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123'
    process.env.WHATSAPP_RECIPIENTS = '989120000000, 989130000000'

    expect(channelConfigured('rubika')).toBe(true)
    expect(channelConfigured('bale')).toBe(true)
    expect(channelConfigured('eitaa')).toBe(true)
    expect(channelConfigured('telegram')).toBe(true)
    expect(channelConfigured('telegram-story')).toBe(true)
    expect(channelConfigured('whatsapp')).toBe(true)

    delete process.env.TELEGRAM_CHANNEL_ID
    process.env.TELEGRAM_CHAT_ID = '-100123'
    expect(channelConfigured('telegram')).toBe(true)

    process.env.TELEGRAM_CHAT_ID = ' '
    expect(channelConfigured('telegram')).toBe(false)

    process.env.TELEGRAM_BUSINESS_CONNECTION_ID = ' '
    expect(channelConfigured('telegram-story')).toBe(false)

    process.env.WHATSAPP_RECIPIENTS = ' '
    expect(channelConfigured('whatsapp')).toBe(false)
  })
})

describe('per-video destination checkboxes', () => {
  it('recognises Telegram as a publishing target', () => {
    expect(isPublishTarget('telegram')).toBe(true)
    expect(isPublishTarget('telegram-story')).toBe(true)
    expect(isPublishTarget('unknown')).toBe(false)
    expect(TARGET_FIELD_BY_TARGET['telegram-story']).toBe('destinationTelegramStory')
  })

  it('treats missing checkboxes as enabled and unchecked boxes as disabled', () => {
    expect(targetEnabledForVideo({}, 'telegram')).toBe(true)
    expect(targetEnabledForVideo({ destinationTelegram: true }, 'telegram')).toBe(true)
    expect(targetEnabledForVideo({ destinationTelegram: false }, 'telegram')).toBe(false)
    expect(targetEnabledForVideo({ destinationEitaa: false }, 'eitaa')).toBe(false)
    expect(targetEnabledForVideo({ storyEnabled: false }, 'instagram-story')).toBe(false)
    expect(TARGET_FIELD_BY_TARGET.whatsapp).toBe('destinationWhatsapp')
  })
})
