import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

export type StoredAiCredentials = {
  anthropicApiKey: string | null
  openaiApiKey: string | null
  storedAnthropicKey: boolean
  storedOpenaiKey: boolean
  storedAiProvider: unknown
}

const PLACEHOLDER_KEY = /^(YOUR_|ci-only|placeholder)/i

export const isRealAiKey = (value: unknown): value is string => {
  if (typeof value !== 'string') return false
  const key = value.trim()
  return Boolean(key && !PLACEHOLDER_KEY.test(key))
}

const encryptionKey = (): Buffer | null => {
  const secret = process.env.PAYLOAD_SECRET?.trim()
  if (!secret) return null
  return createHash('sha256').update('tbm-ai-api-key-v1:' + secret).digest()
}

/**
 * API keys entered from the admin panel are encrypted before they are stored
 * in the CMS database. The encryption key is derived from PAYLOAD_SECRET.
 */
export const encryptSecret = (value: string): string => {
  const key = encryptionKey()
  if (!key) throw new Error('PAYLOAD_SECRET is required to encrypt AI API keys.')
  const plaintext = String(value || '').trim()
  if (!plaintext) throw new Error('Cannot encrypt an empty secret.')

  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return [
    'enc',
    'v1',
    iv.toString('base64url'),
    tag.toString('base64url'),
    encrypted.toString('base64url'),
  ].join(':')
}

export const decryptSecret = (value: unknown): string | null => {
  if (typeof value !== 'string') return null
  const stored = value.trim()
  if (!stored) return null
  // Allow a plaintext value set manually in the database during operations.
  if (!stored.startsWith('enc:v1:')) return stored

  const parts = stored.split(':')
  if (parts.length !== 5) return null
  const key = encryptionKey()
  if (!key) return null

  try {
    const iv = Buffer.from(parts[2], 'base64url')
    const tag = Buffer.from(parts[3], 'base64url')
    const data = Buffer.from(parts[4], 'base64url')
    if (iv.length !== 12 || tag.length !== 16 || !data.length) return null
    const decipher = createDecipheriv('aes-256-gcm', key, iv)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
  } catch {
    return null
  }
}

const EMPTY_CREDENTIALS: StoredAiCredentials = {
  anthropicApiKey: null,
  openaiApiKey: null,
  storedAnthropicKey: false,
  storedOpenaiKey: false,
  storedAiProvider: null,
}

const CACHE_TTL_MS = 10_000
let credentialsCache: { value: StoredAiCredentials; at: number } | undefined
let pendingCredentials: Promise<StoredAiCredentials> | undefined
let cacheVersion = 0

export const clearAiCredentialsCache = (): void => {
  cacheVersion += 1
  credentialsCache = undefined
  pendingCredentials = undefined
}

const isTestRuntime = (): boolean =>
  Boolean(process.env.VITEST || process.env.NODE_ENV === 'test')

export async function getStoredAiCredentials(): Promise<StoredAiCredentials> {
  // Unit/integration tests run without a database; use environment keys only.
  if (isTestRuntime()) return EMPTY_CREDENTIALS

  const now = Date.now()
  if (credentialsCache && now - credentialsCache.at < CACHE_TTL_MS) {
    return credentialsCache.value
  }
  if (pendingCredentials) return pendingCredentials

  const version = cacheVersion
  const load = (async (): Promise<StoredAiCredentials> => {
    try {
      const [{ getPayload }, { default: config }] = await Promise.all([
        import('payload'),
        import('@payload-config'),
      ])
      const payload = await getPayload({ config })
      const global = (await payload.findGlobal({
        slug: 'content-ai-settings',
        depth: 0,
        overrideAccess: true,
      })) as unknown as Record<string, unknown>

      const anthropic = decryptSecret(global?.anthropicApiKey)
      const openai = decryptSecret(global?.openaiApiKey)
      return {
        anthropicApiKey: isRealAiKey(anthropic) ? anthropic.trim() : null,
        openaiApiKey: isRealAiKey(openai) ? openai.trim() : null,
        storedAnthropicKey: isRealAiKey(anthropic),
        storedOpenaiKey: isRealAiKey(openai),
        storedAiProvider: global?.aiProvider ?? null,
      }
    } catch {
      return EMPTY_CREDENTIALS
    }
  })()

  pendingCredentials = load
  try {
    const value = await load
    if (pendingCredentials === load) pendingCredentials = undefined
    if (version === cacheVersion) credentialsCache = { value, at: Date.now() }
    return value
  } catch {
    if (pendingCredentials === load) pendingCredentials = undefined
    return EMPTY_CREDENTIALS
  }
}

export const getEffectiveOpenAiKey = async (): Promise<string | null> => {
  const stored = await getStoredAiCredentials()
  if (stored.openaiApiKey) return stored.openaiApiKey
  const envKey = process.env.OPENAI_API_KEY?.trim()
  return isRealAiKey(envKey) ? envKey.trim() : null
}

export const getOpenAiBaseUrl = (): string =>
  (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '')
