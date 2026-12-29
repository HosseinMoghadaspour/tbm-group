import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  HeyGenApiError,
  createHeyGenVideo,
  getHeyGenVideoStatus,
  synthesizeHeyGenSpeech,
} from '@/lib/studio/providers/heygen'

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('HeyGen v3 provider', () => {
  it('creates a built-in voice avatar video through /v3/videos', async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = []
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), init })
      return jsonResponse({ data: { video_id: 'vid_123', status: 'waiting' } })
    })
    vi.stubGlobal('fetch', fetchMock)

    const videoId = await createHeyGenVideo({
      apiKey: 'test-key',
      avatarId: 'avatar_1',
      voice: {
        type: 'text',
        text: 'سلام دنیا',
        voiceId: 'voice_fa',
        engineSettings: { engine_type: 'heygen_voice', model: 'heygen-voice-1' },
      },
      title: 'TBM video',
      backgroundColor: '#061729',
    })

    expect(videoId).toBe('vid_123')
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('https://api.heygen.com/v3/videos')
    expect(calls[0].init?.method).toBe('POST')
    expect((calls[0].init?.headers as Record<string, string>)['X-Api-Key']).toBe('test-key')
    const body = JSON.parse(String(calls[0].init?.body)) as Record<string, unknown>
    expect(body).toMatchObject({
      type: 'avatar',
      avatar_id: 'avatar_1',
      aspect_ratio: '9:16',
      resolution: '1080p',
      script: 'سلام دنیا',
      voice_id: 'voice_fa',
      voice_settings: {
        speed: 1,
        engine_settings: { engine_type: 'heygen_voice', model: 'heygen-voice-1' },
      },
    })
    expect(body.audio_url).toBeUndefined()
  })

  it('surfaces exhausted HeyGen credits as a typed 402 and does not retry', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ error: { code: 'insufficient_credits', message: 'Insufficient credits' } }, 402),
    )
    vi.stubGlobal('fetch', fetchMock)

    const result = await createHeyGenVideo({
      apiKey: 'k',
      avatarId: 'a',
      voice: { type: 'text', text: 'Hello', voiceId: 'v' },
      title: 't',
    }).catch((error: unknown) => error)

    expect(result).toBeInstanceOf(HeyGenApiError)
    expect(result).toMatchObject({ status: 402, name: 'HeyGenApiError' })
    expect((result as Error).message).toContain('اعتبار حساب HeyGen')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('retries without engine settings when the voice rejects the engine', async () => {
    const bodies: Record<string, unknown>[] = []
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>)
      if (bodies.length === 1) {
        return jsonResponse({ error: { code: 'invalid_parameter', message: 'engine mismatch' } }, 400)
      }
      return jsonResponse({ data: { video_id: 'vid_456', status: 'waiting' } })
    })
    vi.stubGlobal('fetch', fetchMock)

    const videoId = await createHeyGenVideo({
      apiKey: 'k',
      avatarId: 'a',
      voice: {
        type: 'text',
        text: 'Hello',
        voiceId: 'v',
        engineSettings: { engine_type: 'heygen_voice' },
      },
      title: 't',
    })

    expect(videoId).toBe('vid_456')
    expect(bodies).toHaveLength(2)
    expect((bodies[0].voice_settings as Record<string, unknown>).engine_settings).toEqual({
      engine_type: 'heygen_voice',
    })
    expect((bodies[1].voice_settings as Record<string, unknown>).engine_settings).toBeUndefined()
  })

  it('creates an audio-driven avatar video with audio_url', async () => {
    let body: Record<string, unknown> = {}
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
        body = JSON.parse(String(init?.body)) as Record<string, unknown>
        return jsonResponse({ data: { video_id: 'vid_audio', status: 'waiting' } })
      }),
    )

    const videoId = await createHeyGenVideo({
      apiKey: 'k',
      avatarId: 'a',
      voice: { type: 'audio', audioUrl: 'https://example.com/voice.mp3' },
      title: 't',
    })

    expect(videoId).toBe('vid_audio')
    expect(body.audio_url).toBe('https://example.com/voice.mp3')
    expect(body.script).toBeUndefined()
  })

  it('synthesizes speech with HeyGen built-in TTS and downloads the mp3', async () => {
    const audioBytes = new Uint8Array(1200).fill(7)
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url === 'https://api.heygen.com/v3/models/audio/tts') {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>
        expect(body).toMatchObject({
          voice_id: 'v_fa',
          language: 'fa',
          output_format: { encoding: 'mp3', sample_rate_hertz: 44100 },
        })
        return jsonResponse({
          data: { audio_url: 'https://cdn.heygen.com/audio.mp3', duration: 2.4, model: 'heygen-voice-1' },
        })
      }
      if (url === 'https://cdn.heygen.com/audio.mp3') {
        return new Response(audioBytes, { status: 200 })
      }
      throw new Error('unexpected url ' + url)
    })
    vi.stubGlobal('fetch', fetchMock)

    const buffer = await synthesizeHeyGenSpeech({
      apiKey: 'k',
      voiceId: 'v_fa',
      text: 'سلام دنیا',
      language: 'fa',
    })

    expect(buffer?.byteLength).toBe(1200)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('returns null when HeyGen TTS fails so callers can fall back', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ error: { code: 'unauthorized', message: 'Unauthorized' } }, 401)),
    )

    await expect(
      synthesizeHeyGenSpeech({ apiKey: 'k', voiceId: 'v', text: 'Hello', language: 'en' }),
    ).resolves.toBeNull()
  })

  it('maps the v3 video status response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({
          data: {
            id: 'vid',
            status: 'completed',
            video_url: 'https://cdn.heygen.com/video.mp4',
            thumbnail_url: 'https://cdn.heygen.com/thumb.jpg',
            duration: 12.5,
          },
        }),
      ),
    )

    const status = await getHeyGenVideoStatus({ apiKey: 'k', videoId: 'vid' })
    expect(status).toMatchObject({
      status: 'completed',
      videoUrl: 'https://cdn.heygen.com/video.mp4',
      thumbnailUrl: 'https://cdn.heygen.com/thumb.jpg',
      duration: 12.5,
      error: null,
    })
  })
})
