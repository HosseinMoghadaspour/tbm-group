import type { Payload } from 'payload'

import { decryptSecret, isRealAiKey } from '@/lib/ai/credentials'

import {
  DEFAULT_ELEVENLABS_MODEL_ID,
  DEFAULT_ELEVENLABS_VOICE_ID,
  DEFAULT_HEYGEN_BACKGROUND_COLOR,
  DEFAULT_VIDEO_BASE_INSTRUCTIONS,
  DEFAULT_VIDEO_CTA,
} from './videoDefaults'

export type EffectiveVideoSettings = {
  baseInstructions: string
  defaultCta: string
  heygenApiKey: string
  heygenAvatarId: string
  heygenVoiceId: string
  heygenBackgroundColor: string
  elevenlabsApiKey: string
  elevenlabsVoiceId: string
  elevenlabsModelId: string
  storedHeygenKey: boolean
  storedElevenlabsKey: boolean
}

const clean = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

const pickStoredOrEnvKey = (
  storedValue: unknown,
  envValue: string | undefined,
): { key: string; stored: boolean } => {
  const decrypted = decryptSecret(storedValue)
  if (isRealAiKey(decrypted)) return { key: decrypted.trim(), stored: true }
  const env = clean(envValue)
  if (isRealAiKey(env)) return { key: env, stored: false }
  return { key: '', stored: false }
}

const normalizeColor = (value: unknown): string => {
  const color = clean(value)
  return /^#[0-9a-f]{3,8}$/i.test(color) ? color : DEFAULT_HEYGEN_BACKGROUND_COLOR
}

/**
 * Loads the saved Video Studio base instructions and provider credentials.
 * Admin-panel keys are stored encrypted in the `video-settings` global;
 * environment variables remain supported as a fallback.
 */
export async function loadVideoSettings(payload: Payload): Promise<EffectiveVideoSettings> {
  let stored: Record<string, unknown> = {}
  try {
    stored = (await payload.findGlobal({
      slug: 'video-settings' as never,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
  } catch {
    stored = {}
  }

  const heygen = pickStoredOrEnvKey(stored.heygenApiKey, process.env.HEYGEN_API_KEY)
  const elevenlabs = pickStoredOrEnvKey(stored.elevenlabsApiKey, process.env.ELEVENLABS_API_KEY)

  return {
    baseInstructions: clean(stored.baseInstructions) || DEFAULT_VIDEO_BASE_INSTRUCTIONS,
    defaultCta: clean(stored.defaultCta) || DEFAULT_VIDEO_CTA,
    heygenApiKey: heygen.key,
    heygenAvatarId: clean(stored.heygenAvatarId) || clean(process.env.HEYGEN_AVATAR_ID),
    heygenVoiceId: clean(stored.heygenVoiceId) || clean(process.env.HEYGEN_VOICE_ID),
    heygenBackgroundColor: normalizeColor(
      clean(stored.heygenBackgroundColor) || process.env.HEYGEN_BACKGROUND_COLOR,
    ),
    elevenlabsApiKey: elevenlabs.key,
    elevenlabsVoiceId:
      clean(stored.elevenlabsVoiceId) ||
      clean(process.env.ELEVENLABS_VOICE_ID) ||
      DEFAULT_ELEVENLABS_VOICE_ID,
    elevenlabsModelId:
      clean(stored.elevenlabsModelId) ||
      clean(process.env.ELEVENLABS_MODEL_ID) ||
      DEFAULT_ELEVENLABS_MODEL_ID,
    storedHeygenKey: heygen.stored,
    storedElevenlabsKey: elevenlabs.stored,
  }
}

export const isHeyGenConfigured = (settings: EffectiveVideoSettings): boolean =>
  Boolean(settings.heygenApiKey && settings.heygenAvatarId)

export const isElevenLabsConfigured = (settings: EffectiveVideoSettings): boolean =>
  Boolean(settings.elevenlabsApiKey && settings.elevenlabsVoiceId)
