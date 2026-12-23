import { describe, expect, it } from 'vitest'

import {
  decryptSecret,
  encryptSecret,
  getEffectiveOpenAiKey,
  getStoredAiCredentials,
  isRealAiKey,
} from '@/lib/ai/credentials'

describe('AI API key credentials', () => {
  it('encrypts stored keys with PAYLOAD_SECRET and detects tampering', () => {
    const originalSecret = process.env.PAYLOAD_SECRET
    process.env.PAYLOAD_SECRET = 'unit-test-payload-secret'
    try {
      const encrypted = encryptSecret('sk-ant-test-secret-key')
      expect(encrypted.startsWith('enc:v1:')).toBe(true)
      expect(encrypted).not.toContain('sk-ant-test-secret-key')
      expect(decryptSecret(encrypted)).toBe('sk-ant-test-secret-key')
      expect(decryptSecret(encrypted.slice(0, -2) + 'xx')).toBeNull()
    } finally {
      if (originalSecret === undefined) Reflect.deleteProperty(process.env, 'PAYLOAD_SECRET')
      else process.env.PAYLOAD_SECRET = originalSecret
    }
  })

  it('requires PAYLOAD_SECRET before encrypting a key', () => {
    const originalSecret = process.env.PAYLOAD_SECRET
    Reflect.deleteProperty(process.env, 'PAYLOAD_SECRET')
    try {
      expect(() => encryptSecret('sk-ant-test-secret-key')).toThrow(/PAYLOAD_SECRET/)
    } finally {
      if (originalSecret !== undefined) process.env.PAYLOAD_SECRET = originalSecret
    }
  })

  it('rejects empty and placeholder keys', () => {
    expect(isRealAiKey('')).toBe(false)
    expect(isRealAiKey('   ')).toBe(false)
    expect(isRealAiKey('YOUR_ANTHROPIC_API_KEY')).toBe(false)
    expect(isRealAiKey('ci-only-placeholder-key')).toBe(false)
    expect(isRealAiKey('sk-ant-real-key')).toBe(true)
  })

  it('uses no database-stored keys in the test runtime', async () => {
    const stored = await getStoredAiCredentials()
    expect(stored.anthropicApiKey).toBeNull()
    expect(stored.openaiApiKey).toBeNull()
    expect(stored.storedAnthropicKey).toBe(false)
    expect(stored.storedOpenaiKey).toBe(false)
  })

  it('falls back to the OpenAI environment key when no admin key is stored', async () => {
    const originalKey = process.env.OPENAI_API_KEY
    process.env.OPENAI_API_KEY = 'sk-env-test-key'
    try {
      expect(await getEffectiveOpenAiKey()).toBe('sk-env-test-key')
      process.env.OPENAI_API_KEY = 'YOUR_OPENAI_API_KEY'
      expect(await getEffectiveOpenAiKey()).toBeNull()
    } finally {
      if (originalKey === undefined) Reflect.deleteProperty(process.env, 'OPENAI_API_KEY')
      else process.env.OPENAI_API_KEY = originalKey
    }
  })
})
