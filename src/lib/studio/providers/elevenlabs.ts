export type ElevenLabsVoiceOption = {
  id: string
  name: string
  category?: string
  labels?: Record<string, string>
  previewUrl?: string
}

const baseUrl = (): string =>
  (process.env.ELEVENLABS_BASE_URL?.trim() || 'https://api.elevenlabs.io').replace(/\/+$/, '')

function cleanText(text: string): string {
  return text
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

async function readError(response: Response): Promise<string> {
  try {
    const text = await response.text()
    if (!text) return ''
    try {
      const parsed = JSON.parse(text) as {
        detail?: string | { message?: string }
        message?: string
      }
      if (typeof parsed.detail === 'string') return parsed.detail
      if (parsed.detail && typeof parsed.detail.message === 'string') return parsed.detail.message
      if (typeof parsed.message === 'string') return parsed.message
    } catch {
      // Fall through to raw response text.
    }
    return text
  } catch {
    return ''
  }
}

/**
 * Converts text to speech with ElevenLabs. Returns null when the request fails
 * so the studio can fall back to the existing OpenAI voice.
 */
export async function synthesizeElevenLabsSpeech(input: {
  apiKey: string
  voiceId: string
  modelId?: string
  text: string
}): Promise<Buffer | null> {
  const text = cleanText(input.text)
  if (!text || !input.apiKey || !input.voiceId) return null
  const modelId = input.modelId?.trim() || 'eleven_multilingual_v2'
  try {
    const url =
      baseUrl() +
      '/v1/text-to-speech/' +
      encodeURIComponent(input.voiceId) +
      '?output_format=mp3_44100_128'
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'xi-api-key': input.apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text: text.slice(0, 4500),
        model_id: modelId,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0,
          use_speaker_boost: true,
        },
      }),
      signal: AbortSignal.timeout(60_000),
    })
    if (!response.ok) {
      const detail = await readError(response)
      console.warn(
        '[studio] ElevenLabs TTS failed with HTTP ' + response.status + (detail ? ': ' + detail.slice(0, 300) : ''),
      )
      return null
    }
    const buffer = Buffer.from(await response.arrayBuffer())
    return buffer.byteLength > 500 ? buffer : null
  } catch (error) {
    console.warn('[studio] ElevenLabs TTS request failed:', error)
    return null
  }
}

export async function listElevenLabsVoices(apiKey: string): Promise<ElevenLabsVoiceOption[]> {
  const response = await fetch(baseUrl() + '/v1/voices', {
    headers: { 'xi-api-key': apiKey, Accept: 'application/json' },
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) {
    const detail = await readError(response)
    throw new Error(
      'دریافت صداهای ElevenLabs ناموفق بود (HTTP ' +
        response.status +
        (detail ? ': ' + detail.slice(0, 200) : '') +
        ')',
    )
  }
  const json = (await response.json()) as {
    voices?: Array<{
      voice_id?: string
      name?: string
      category?: string
      labels?: Record<string, string>
      preview_url?: string
    }>
  }
  return (json.voices || [])
    .filter((voice) => typeof voice.voice_id === 'string' && voice.voice_id)
    .map((voice) => ({
      id: String(voice.voice_id),
      name: String(voice.name || voice.voice_id),
      category: voice.category,
      labels: voice.labels,
      previewUrl: voice.preview_url,
    }))
    .slice(0, 400)
}
