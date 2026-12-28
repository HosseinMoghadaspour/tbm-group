import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

import { encryptSecret, isRealAiKey } from '@/lib/ai/credentials'
import { listElevenLabsVoices } from '@/lib/studio/providers/elevenlabs'
import { listHeyGenAvatars, listHeyGenVoices } from '@/lib/studio/providers/heygen'
import {
  isElevenLabsConfigured,
  isHeyGenConfigured,
  loadVideoSettings,
} from '@/lib/studio/videoSettings'

export const runtime = 'nodejs'

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message.slice(0, 300) : fallback
}

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })
  try {
    const settings = await loadVideoSettings(payload)
    return Response.json(
      {
        baseInstructions: settings.baseInstructions,
        defaultCta: settings.defaultCta,
        heygenAvatarId: settings.heygenAvatarId,
        heygenVoiceId: settings.heygenVoiceId,
        heygenBackgroundColor: settings.heygenBackgroundColor,
        elevenlabsVoiceId: settings.elevenlabsVoiceId,
        elevenlabsModelId: settings.elevenlabsModelId,
        heygenConfigured: isHeyGenConfigured(settings),
        elevenlabsConfigured: isElevenLabsConfigured(settings),
        heygenApiKeyConfigured: Boolean(settings.heygenApiKey),
        elevenlabsApiKeyConfigured: Boolean(settings.elevenlabsApiKey),
        storedHeygenKey: settings.storedHeygenKey,
        storedElevenlabsKey: settings.storedElevenlabsKey,
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  } catch (error) {
    console.error('[video-settings] load failed:', error)
    return Response.json({ error: 'دریافت تنظیمات ویدیو ممکن نشد.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return Response.json({ error: 'Authentication required.' }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return Response.json({ error: 'درخواست نامعتبر است.' }, { status: 400 })
  }

  const action = typeof body.action === 'string' ? body.action : ''

  if (
    action === 'list-heygen-avatars' ||
    action === 'list-heygen-voices' ||
    action === 'list-elevenlabs-voices'
  ) {
    try {
      const settings = await loadVideoSettings(payload)
      const typedKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : ''
      if (action === 'list-heygen-avatars' || action === 'list-heygen-voices') {
        const apiKey = typedKey || settings.heygenApiKey
        if (!apiKey) {
          return Response.json(
            { error: 'اول کلید API HeyGen را وارد و ذخیره کنید.' },
            { status: 400 },
          )
        }
        if (action === 'list-heygen-voices') {
          const voices = await listHeyGenVoices(apiKey)
          return Response.json({ voices })
        }
        const avatars = await listHeyGenAvatars(apiKey)
        return Response.json({ avatars })
      }
      const apiKey = typedKey || settings.elevenlabsApiKey
      if (!apiKey) {
        return Response.json(
          { error: 'اول کلید API ElevenLabs را وارد و ذخیره کنید.' },
          { status: 400 },
        )
      }
      const voices = await listElevenLabsVoices(apiKey)
      return Response.json({ voices })
    } catch (error) {
      console.error('[video-settings] provider list failed:', error)
      return Response.json(
        { error: errorMessage(error, 'دریافت اطلاعات از سرویس ممکن نشد.') },
        { status: 502 },
      )
    }
  }

  const baseInstructions =
    typeof body.baseInstructions === 'string' ? body.baseInstructions.trim().slice(0, 8000) : ''
  const defaultCta = typeof body.defaultCta === 'string' ? body.defaultCta.trim().slice(0, 1000) : ''
  const heygenAvatarId =
    typeof body.heygenAvatarId === 'string' ? body.heygenAvatarId.trim().slice(0, 200) : ''
  const heygenVoiceId =
    typeof body.heygenVoiceId === 'string' ? body.heygenVoiceId.trim().slice(0, 200) : ''
  const heygenBackgroundColor =
    typeof body.heygenBackgroundColor === 'string' ? body.heygenBackgroundColor.trim().slice(0, 20) : ''
  const elevenlabsVoiceId =
    typeof body.elevenlabsVoiceId === 'string' ? body.elevenlabsVoiceId.trim().slice(0, 120) : ''
  const elevenlabsModelId =
    typeof body.elevenlabsModelId === 'string' ? body.elevenlabsModelId.trim().slice(0, 120) : ''

  if (heygenBackgroundColor && !/^#[0-9a-f]{3,8}$/i.test(heygenBackgroundColor)) {
    return Response.json({ error: 'کد رنگ پس‌زمینه باید مثل #061729 باشد.' }, { status: 400 })
  }

  const readApiKey = (value: unknown, label: string): { value?: string; error?: string } => {
    if (value === undefined || value === null || value === '') return {}
    if (typeof value !== 'string') return { error: label + ' معتبر نیست.' }
    const key = value.trim()
    if (!key) return {}
    if (key.length < 8 || key.length > 500 || /\s/.test(key) || !isRealAiKey(key)) {
      return { error: label + ' معتبر نیست. کلید را کامل و بدون فاصله وارد کنید.' }
    }
    return { value: key }
  }

  const heygenKey = readApiKey(body.heygenApiKey, 'کلید HeyGen')
  const elevenlabsKey = readApiKey(body.elevenlabsApiKey, 'کلید ElevenLabs')
  if (heygenKey.error || elevenlabsKey.error) {
    return Response.json({ error: heygenKey.error || elevenlabsKey.error }, { status: 400 })
  }

  try {
    const data: Record<string, unknown> = {
      baseInstructions,
      defaultCta,
      heygenAvatarId,
      heygenVoiceId,
      heygenBackgroundColor,
      elevenlabsVoiceId,
      elevenlabsModelId,
    }
    if (body.clearHeygenApiKey === true) {
      data.heygenApiKey = null
    } else if (heygenKey.value) {
      data.heygenApiKey = encryptSecret(heygenKey.value)
    }
    if (body.clearElevenlabsApiKey === true) {
      data.elevenlabsApiKey = null
    } else if (elevenlabsKey.value) {
      data.elevenlabsApiKey = encryptSecret(elevenlabsKey.value)
    }

    await payload.updateGlobal({
      slug: 'video-settings' as never,
      overrideAccess: true,
      data: data as never,
    })
    return Response.json({ ok: true })
  } catch (error) {
    console.error('[video-settings] save failed:', error)
    return Response.json({ error: 'ذخیرهٔ تنظیمات ویدیو ممکن نشد.' }, { status: 500 })
  }
}
