import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const anthropicMocks = vi.hoisted(() => ({
  isAnthropicConfigured: vi.fn(() => false),
  getAnthropicClient: vi.fn(),
}))

vi.mock('@/lib/anthropic', () => ({
  isAnthropicConfigured: anthropicMocks.isAnthropicConfigured,
  getAnthropicClient: anthropicMocks.getAnthropicClient,
}))

import {
  analyzeImage,
  clearAiProviderCache,
  generateStructured,
  generateText,
  getModelForProvider,
  isAiConfigured,
  resolveAiSelection,
  streamAiChat,
} from '@/lib/ai/provider'

const originalEnv = { ...process.env }
const originalFetch = global.fetch

const setOpenAiOnly = () => {
  delete process.env.ANTHROPIC_API_KEY
  process.env.OPENAI_API_KEY = 'sk-test-openai-key'
  process.env.ANTHROPIC_BASE_URL = ''
  process.env.OPENAI_MODEL = 'gpt-4o'
  process.env.OPENAI_CHAT_MODEL = ''
  process.env.OPENAI_CONTENT_MODEL = ''
  process.env.AI_PROVIDER = 'openai'
  anthropicMocks.isAnthropicConfigured.mockReturnValue(false)
  clearAiProviderCache()
}

const setAnthropicOnly = () => {
  process.env.ANTHROPIC_API_KEY = 'sk-ant-test-key'
  delete process.env.OPENAI_API_KEY
  process.env.AI_PROVIDER = 'anthropic'
  process.env.CONTENT_AI_MODEL = 'claude-sonnet-5'
  process.env.CHAT_MODEL = ''
  anthropicMocks.isAnthropicConfigured.mockReturnValue(true)
  clearAiProviderCache()
}

const mockFetchJson = (json: unknown, status = 200) => {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(json), { status }))
  global.fetch = fetchMock as unknown as typeof fetch
  return fetchMock
}

beforeEach(() => {
  process.env = { ...originalEnv, VITEST: 'true' }
  process.env.AI_PROVIDER = 'auto'
  clearAiProviderCache()
  anthropicMocks.isAnthropicConfigured.mockReturnValue(false)
  anthropicMocks.getAnthropicClient.mockReset()
})

afterEach(() => {
  process.env = { ...originalEnv }
  global.fetch = originalFetch
  vi.restoreAllMocks()
  clearAiProviderCache()
})

describe('AI provider selection', () => {
  it('auto prefers Anthropic when configured, otherwise OpenAI', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-ant-test-key'
    process.env.OPENAI_API_KEY = 'sk-test-openai-key'
    process.env.AI_PROVIDER = 'auto'
    anthropicMocks.isAnthropicConfigured.mockReturnValue(true)

    const auto = await resolveAiSelection('chat')
    expect(auto?.provider).toBe('anthropic')
    expect(auto?.model).toBe('claude-sonnet-5')

    anthropicMocks.isAnthropicConfigured.mockReturnValue(false)
    const openai = await resolveAiSelection('chat')
    expect(openai?.provider).toBe('openai')
    expect(openai?.model).toBe('gpt-4o')
  })

  it('honors AI_PROVIDER=openai for chat and content models', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-ant-test-key'
    process.env.OPENAI_API_KEY = 'sk-test-openai-key'
    process.env.OPENAI_CHAT_MODEL = 'gpt-4.1-mini'
    process.env.OPENAI_CONTENT_MODEL = 'gpt-4.1'
    process.env.AI_PROVIDER = 'openai'
    anthropicMocks.isAnthropicConfigured.mockReturnValue(true)

    expect((await resolveAiSelection('chat'))?.model).toBe('gpt-4.1-mini')
    expect((await resolveAiSelection('content'))?.model).toBe('gpt-4.1')
  })

  it('falls back to the other configured provider when the selected key is missing', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-ant-test-key'
    delete process.env.OPENAI_API_KEY
    process.env.AI_PROVIDER = 'openai'
    anthropicMocks.isAnthropicConfigured.mockReturnValue(true)

    const selection = await resolveAiSelection('chat')
    expect(selection?.provider).toBe('anthropic')
    expect(selection?.fellBack).toBe(true)
  })

  it('treats placeholder keys as not configured', async () => {
    process.env.ANTHROPIC_API_KEY = 'YOUR_ANTHROPIC_API_KEY'
    process.env.OPENAI_API_KEY = 'YOUR_OPENAI_API_KEY'
    process.env.AI_PROVIDER = 'auto'
    anthropicMocks.isAnthropicConfigured.mockReturnValue(false)

    expect(await resolveAiSelection('chat')).toBeNull()
    expect(await isAiConfigured('chat')).toBe(false)
  })

  it('maps provider models independently', () => {
    process.env.CONTENT_AI_MODEL = 'claude-custom'
    process.env.CHAT_MODEL = 'claude-chat'
    process.env.OPENAI_MODEL = 'gpt-custom'
    expect(getModelForProvider('anthropic', 'chat')).toBe('claude-chat')
    expect(getModelForProvider('anthropic', 'content')).toBe('claude-custom')
    expect(getModelForProvider('openai', 'chat')).toBe('gpt-custom')
    expect(getModelForProvider('openai', 'content')).toBe('gpt-custom')
  })
})

describe('OpenAI provider calls', () => {
  it('generateText sends system + user messages and returns text', async () => {
    setOpenAiOnly()
    const fetchMock = mockFetchJson({
      choices: [{ message: { role: 'assistant', content: 'پاسخ آزمایشی' } }],
    })

    const result = await generateText({
      system: 'system prompt',
      prompt: 'user prompt',
      maxTokens: 300,
      task: 'chat',
    })

    expect(result).toEqual({ text: 'پاسخ آزمایشی', provider: 'openai', model: 'gpt-4o' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.openai.com/v1/chat/completions')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer sk-test-openai-key')
    const body = JSON.parse(String(init.body))
    expect(body.model).toBe('gpt-4o')
    expect(body.max_tokens).toBe(300)
    expect(body.messages).toEqual([
      { role: 'system', content: 'system prompt' },
      { role: 'user', content: 'user prompt' },
    ])
  })

  it('generateStructured requests a function tool and parses arguments', async () => {
    setOpenAiOnly()
    const fetchMock = mockFetchJson({
      choices: [
        {
          message: {
            tool_calls: [
              {
                function: {
                  name: 'save_profile',
                  arguments: JSON.stringify({ city: 'تهران', phase: 'single' }),
                },
              },
            ],
          },
        },
      ],
    })

    const result = await generateStructured({
      prompt: 'extract',
      maxTokens: 200,
      tool: {
        name: 'save_profile',
        description: 'save extracted profile',
        schema: { type: 'object', properties: { city: { type: 'string' } } },
      },
    })

    expect(result.provider).toBe('openai')
    expect(result.input).toEqual({ city: 'تهران', phase: 'single' })
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    const body = JSON.parse(String(init.body))
    expect(body.tool_choice).toEqual({ type: 'function', function: { name: 'save_profile' } })
    expect(body.tools[0].function.name).toBe('save_profile')
  })

  it('analyzeImage sends a data URL image part', async () => {
    setOpenAiOnly()
    const fetchMock = mockFetchJson({
      choices: [{ message: { content: 'برند: TBM' } }],
    })

    const result = await analyzeImage({
      system: 'read the image',
      prompt: 'extract facts',
      mediaType: 'image/png',
      base64: 'aGVsbG8=',
      maxTokens: 500,
    })

    expect(result.text).toBe('برند: TBM')
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    const body = JSON.parse(String(init.body))
    const userContent = body.messages[1].content
    expect(userContent[0]).toEqual({ type: 'text', text: 'extract facts' })
    expect(userContent[1].image_url.url).toBe('data:image/png;base64,aGVsbG8=')
  })

  it('surfaces OpenAI HTTP errors', async () => {
    setOpenAiOnly()
    global.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ error: { message: 'invalid api key' } }), { status: 401 }),
    ) as unknown as typeof fetch

    await expect(generateText({ prompt: 'hi' })).rejects.toThrow(/HTTP 401: invalid api key/)
  })

  it('streams OpenAI SSE chunks and emits end', async () => {
    setOpenAiOnly()
    const encoder = new TextEncoder()
    global.fetch = vi.fn(async () => {
      const body = new ReadableStream({
        start(controller) {
          controller.enqueue(
            encoder.encode('data: {"choices":[{"delta":{"content":"سلام "}}]}\n\n'),
          )
          controller.enqueue(
            encoder.encode('data: {"choices":[{"delta":{"content":"دنیا"}}]}\n\n'),
          )
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        },
      })
      return new Response(body, { status: 200 })
    }) as unknown as typeof fetch

    const stream = await streamAiChat({
      system: 'system',
      messages: [{ role: 'user', content: 'hello' }],
      maxTokens: 100,
    })

    const events: string[] = []
    let connected = false
    await new Promise<void>((resolve, reject) => {
      stream.on('connect', () => {
        connected = true
      })
      stream.on('text', (chunk) => events.push(chunk))
      stream.on('error', reject)
      stream.on('end', resolve)
    })

    expect(connected).toBe(true)
    expect(events.join('')).toBe('سلام دنیا')
  })
})

describe('Anthropic provider calls', () => {
  it('generateText and generateStructured use the Anthropic SDK shape', async () => {
    setAnthropicOnly()
    const create = vi
      .fn()
      .mockResolvedValueOnce({
        content: [
          { type: 'text', text: 'بخش اول' },
          { type: 'text', text: 'بخش دوم' },
        ],
      })
      .mockResolvedValueOnce({
        content: [{ type: 'tool_use', input: { ok: true } }],
      })
    anthropicMocks.getAnthropicClient.mockReturnValue({
      messages: { create },
    } as never)

    const textResult = await generateText({
      system: 'sys',
      prompt: 'hello',
      maxTokens: 150,
      task: 'chat',
    })
    expect(textResult).toEqual({
      text: 'بخش اول\nبخش دوم',
      provider: 'anthropic',
      model: 'claude-sonnet-5',
    })
    expect(create.mock.calls[0][0]).toMatchObject({
      model: 'claude-sonnet-5',
      max_tokens: 150,
      system: 'sys',
      messages: [{ role: 'user', content: 'hello' }],
    })

    const structured = await generateStructured({
      prompt: 'extract',
      maxTokens: 120,
      tool: {
        name: 'save_profile',
        description: 'desc',
        schema: { type: 'object', properties: {} },
      },
    })
    expect(structured.input).toEqual({ ok: true })
    expect(create.mock.calls[1][0]).toMatchObject({
      tool_choice: { type: 'tool', name: 'save_profile' },
      tools: [{ name: 'save_profile', input_schema: { type: 'object', properties: {} } }],
    })
  })
})
