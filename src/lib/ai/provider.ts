import { getAnthropicClient, isAnthropicConfigured } from '@/lib/anthropic'

export type AiProviderId = 'anthropic' | 'openai'
export type AiProviderPreference = AiProviderId | 'auto'
export type AiTask = 'chat' | 'content'

export type AiSelection = {
  provider: AiProviderId
  model: string
  preference: AiProviderPreference
  configured: Record<AiProviderId, boolean>
  fellBack: boolean
}

export type AiChatMessage = { role: 'user' | 'assistant'; content: string }

const PLACEHOLDER_KEY = /^(YOUR_|ci-only|placeholder)/i

const isRealKey = (value: string | undefined): boolean => {
  const key = value?.trim()
  return Boolean(key && !PLACEHOLDER_KEY.test(key))
}

export const isOpenAiConfigured = (): boolean => isRealKey(process.env.OPENAI_API_KEY)

export { isAnthropicConfigured }

export const getConfiguredAiProviders = (): Record<AiProviderId, boolean> => ({
  anthropic: isAnthropicConfigured(),
  openai: isOpenAiConfigured(),
})

export const parseAiProviderPreference = (value: unknown): AiProviderPreference | null => {
  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase()
  if (normalized === 'anthropic' || normalized === 'claude') return 'anthropic'
  if (normalized === 'openai' || normalized === 'chatgpt' || normalized === 'gpt') return 'openai'
  if (normalized === 'auto') return 'auto'
  return null
}

export const getEnvAiProviderPreference = (): AiProviderPreference =>
  parseAiProviderPreference(process.env.AI_PROVIDER) ?? 'auto'

export const getProviderModels = () => ({
  anthropicChat:
    process.env.CHAT_MODEL?.trim() || process.env.CONTENT_AI_MODEL?.trim() || 'claude-sonnet-5',
  anthropicContent:
    process.env.CONTENT_AI_MODEL?.trim() || process.env.CHAT_MODEL?.trim() || 'claude-sonnet-5',
  openaiChat:
    process.env.OPENAI_CHAT_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || 'gpt-4o',
  openaiContent:
    process.env.OPENAI_CONTENT_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || 'gpt-4o',
})

export const getModelForProvider = (provider: AiProviderId, task: AiTask = 'chat'): string => {
  const models = getProviderModels()
  if (provider === 'anthropic') {
    return task === 'content' ? models.anthropicContent : models.anthropicChat
  }
  return task === 'content' ? models.openaiContent : models.openaiChat
}

type StoredProviderPreferenceCache = {
  value: AiProviderPreference | null
  at: number
  promise?: Promise<AiProviderPreference | null>
}

let storedProviderPreferenceCache: StoredProviderPreferenceCache | undefined
const STORED_PREFERENCE_TTL_MS = 10_000

export const clearAiProviderCache = (): void => {
  storedProviderPreferenceCache = undefined
}

async function readStoredAiProviderPreference(): Promise<AiProviderPreference | null> {
  // Unit/integration tests run without a database; never block them on a
  // Postgres lookup just to resolve the admin-selected preference.
  if (process.env.VITEST || process.env.NODE_ENV === 'test') return null

  const cache = storedProviderPreferenceCache
  if (cache && Date.now() - cache.at < STORED_PREFERENCE_TTL_MS) return cache.value
  if (cache?.promise) return cache.promise

  const promise = (async () => {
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
      })) as unknown as { aiProvider?: unknown }
      return parseAiProviderPreference(global?.aiProvider)
    } catch {
      return null
    }
  })()

  storedProviderPreferenceCache = {
    value: cache?.value ?? null,
    at: Date.now(),
    promise,
  }
  const value = await promise
  storedProviderPreferenceCache = { value, at: Date.now() }
  return value
}

/**
 * Resolves which provider handles an AI request.
 *
 * Order of preference:
 * 1. The admin-selected provider stored in Content AI Settings.
 * 2. The AI_PROVIDER environment variable (anthropic | openai | auto).
 * 3. Auto: Anthropic first when configured, otherwise OpenAI.
 *
 * If the preferred provider's key is missing but the other provider is
 * configured, the request safely falls back to the configured provider.
 */
export async function resolveAiSelection(task: AiTask = 'chat'): Promise<AiSelection | null> {
  const configured = getConfiguredAiProviders()
  const stored = await readStoredAiProviderPreference()
  const envPreference = getEnvAiProviderPreference()
  const preference: AiProviderPreference =
    stored && stored !== 'auto' ? stored : envPreference

  const pick = (candidate: AiProviderId): AiProviderId | null =>
    configured[candidate] ? candidate : null

  let provider: AiProviderId | null
  if (preference === 'auto') {
    provider = pick('anthropic') ?? pick('openai')
  } else {
    provider = pick(preference) ?? pick('anthropic') ?? pick('openai')
  }

  if (!provider) return null

  return {
    provider,
    model: getModelForProvider(provider, task),
    preference,
    configured,
    fellBack: preference !== 'auto' && provider !== preference,
  }
}

export async function isAiConfigured(task: AiTask = 'chat'): Promise<boolean> {
  return Boolean(await resolveAiSelection(task))
}

export const AI_NOT_CONFIGURED_MESSAGE =
  'No AI provider is configured. Add ANTHROPIC_API_KEY (Claude) or OPENAI_API_KEY (ChatGPT) to the server environment.'

// ---------------------------------------------------------------------------
// OpenAI Chat Completions helpers (direct fetch; no extra SDK dependency)
// ---------------------------------------------------------------------------

type OpenAiContentPart = { type?: string; text?: string }
type OpenAiToolCall = {
  function?: { name?: string; arguments?: string }
}
type OpenAiMessage = {
  role?: string
  content?: string | OpenAiContentPart[] | null
  tool_calls?: OpenAiToolCall[]
}
type OpenAiChatResponse = {
  choices?: { message?: OpenAiMessage }[]
  error?: { message?: string }
}

const DEFAULT_OPENAI_BASE_URL = 'https://api.openai.com/v1'

const getOpenAiBaseUrl = (): string =>
  (process.env.OPENAI_BASE_URL?.trim() || DEFAULT_OPENAI_BASE_URL).replace(/\/+$/, '')

const isOpenAiReasoningModel = (model: string): boolean => /^(o[134]|gpt-5)/i.test(model)

function buildOpenAiTokenFields(model: string, maxTokens?: number): Record<string, number> {
  if (!maxTokens || maxTokens <= 0) return {}
  return isOpenAiReasoningModel(model)
    ? { max_completion_tokens: maxTokens }
    : { max_tokens: maxTokens }
}

async function callOpenAiChat(input: {
  model: string
  messages: unknown[]
  maxTokens?: number
  tools?: unknown[]
  toolChoice?: unknown
  stream?: boolean
  signal?: AbortSignal
}): Promise<Response> {
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey || !isRealKey(apiKey)) {
    throw new Error('OPENAI_API_KEY is not configured with a real key.')
  }

  const body: Record<string, unknown> = {
    model: input.model,
    messages: input.messages,
    ...buildOpenAiTokenFields(input.model, input.maxTokens),
  }
  if (input.tools?.length) {
    body.tools = input.tools
    if (input.toolChoice) body.tool_choice = input.toolChoice
  }
  if (input.stream) body.stream = true

  return fetch(getOpenAiBaseUrl() + '/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    ...(input.signal ? { signal: input.signal } : {}),
  })
}

async function openAiResponseError(response: Response): Promise<Error> {
  let details = ''
  try {
    const text = await response.text()
    try {
      const parsed = JSON.parse(text) as { error?: { message?: string } }
      details = parsed.error?.message || text
    } catch {
      details = text
    }
  } catch {
    details = ''
  }
  details = details.trim().slice(0, 600)
  return new Error(
    'OpenAI request failed with HTTP ' + response.status + (details ? ': ' + details : ''),
  )
}

function extractOpenAiText(message: OpenAiMessage | undefined): string {
  if (!message) return ''
  const content = message.content
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => (part && typeof part.text === 'string' ? part.text : ''))
      .join('')
  }
  return ''
}

function stripJsonFences(value: string): string {
  const trimmed = value.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced) return fenced[1].trim()
  return trimmed
}

// ---------------------------------------------------------------------------
// Text generation
// ---------------------------------------------------------------------------

export async function generateText(input: {
  system?: string
  prompt: string
  maxTokens?: number
  task?: AiTask
}): Promise<{ text: string; provider: AiProviderId; model: string }> {
  const selection = await resolveAiSelection(input.task || 'chat')
  if (!selection) throw new Error(AI_NOT_CONFIGURED_MESSAGE)
  const maxTokens = input.maxTokens ?? 1400

  if (selection.provider === 'anthropic') {
    const response = await getAnthropicClient().messages.create({
      model: selection.model,
      max_tokens: maxTokens,
      ...(input.system ? { system: input.system } : {}),
      messages: [{ role: 'user', content: input.prompt }],
    })
    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
    return { text, provider: selection.provider, model: selection.model }
  }

  const response = await callOpenAiChat({
    model: selection.model,
    maxTokens,
    messages: [
      ...(input.system ? [{ role: 'system', content: input.system }] : []),
      { role: 'user', content: input.prompt },
    ],
  })
  if (!response.ok) throw await openAiResponseError(response)
  const json = (await response.json()) as OpenAiChatResponse
  if (json.error?.message) throw new Error('OpenAI error: ' + json.error.message)
  return {
    text: extractOpenAiText(json.choices?.[0]?.message),
    provider: selection.provider,
    model: selection.model,
  }
}

export async function generateStructured(input: {
  system?: string
  prompt: string
  maxTokens?: number
  task?: AiTask
  tool: {
    name: string
    description?: string
    schema: Record<string, unknown>
  }
}): Promise<{
  input: Record<string, unknown>
  provider: AiProviderId
  model: string
}> {
  const selection = await resolveAiSelection(input.task || 'chat')
  if (!selection) throw new Error(AI_NOT_CONFIGURED_MESSAGE)
  const maxTokens = input.maxTokens ?? 1400

  if (selection.provider === 'anthropic') {
    const response = await getAnthropicClient().messages.create({
      model: selection.model,
      max_tokens: maxTokens,
      ...(input.system ? { system: input.system } : {}),
      tools: [
        {
          name: input.tool.name,
          ...(input.tool.description ? { description: input.tool.description } : {}),
          input_schema: input.tool.schema as never,
        },
      ],
      tool_choice: { type: 'tool', name: input.tool.name },
      messages: [{ role: 'user', content: input.prompt }],
    })
    const block = response.content.find((entry) => entry.type === 'tool_use')
    if (!block || block.type !== 'tool_use') {
      throw new Error('The AI did not return the structured tool result.')
    }
    return {
      input: (block.input || {}) as Record<string, unknown>,
      provider: selection.provider,
      model: selection.model,
    }
  }

  const response = await callOpenAiChat({
    model: selection.model,
    maxTokens,
    messages: [
      ...(input.system ? [{ role: 'system', content: input.system }] : []),
      { role: 'user', content: input.prompt },
    ],
    tools: [
      {
        type: 'function',
        function: {
          name: input.tool.name,
          ...(input.tool.description ? { description: input.tool.description } : {}),
          parameters: input.tool.schema,
        },
      },
    ],
    toolChoice: { type: 'function', function: { name: input.tool.name } },
  })
  if (!response.ok) throw await openAiResponseError(response)
  const json = (await response.json()) as OpenAiChatResponse
  if (json.error?.message) throw new Error('OpenAI error: ' + json.error.message)

  const message = json.choices?.[0]?.message
  const toolCall = message?.tool_calls?.[0]
  const rawArguments = toolCall?.function?.arguments ?? extractOpenAiText(message)
  if (!rawArguments) {
    throw new Error('The AI did not return the structured tool result.')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(stripJsonFences(rawArguments))
  } catch {
    throw new Error('The AI returned invalid JSON for the structured tool result.')
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('The AI returned an invalid structured tool result.')
  }

  return {
    input: parsed as Record<string, unknown>,
    provider: selection.provider,
    model: selection.model,
  }
}

export async function analyzeImage(input: {
  system?: string
  prompt: string
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp'
  base64: string
  maxTokens?: number
  task?: AiTask
}): Promise<{ text: string; provider: AiProviderId; model: string }> {
  const selection = await resolveAiSelection(input.task || 'chat')
  if (!selection) throw new Error(AI_NOT_CONFIGURED_MESSAGE)
  const maxTokens = input.maxTokens ?? 1000

  if (selection.provider === 'anthropic') {
    const response = await getAnthropicClient().messages.create({
      model: selection.model,
      max_tokens: maxTokens,
      ...(input.system ? { system: input.system } : {}),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: input.mediaType,
                data: input.base64,
              },
            },
            { type: 'text', text: input.prompt },
          ],
        },
      ],
    })
    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
    return { text, provider: selection.provider, model: selection.model }
  }

  const response = await callOpenAiChat({
    model: selection.model,
    maxTokens,
    messages: [
      ...(input.system ? [{ role: 'system', content: input.system }] : []),
      {
        role: 'user',
        content: [
          { type: 'text', text: input.prompt },
          {
            type: 'image_url',
            image_url: {
              url: 'data:' + input.mediaType + ';base64,' + input.base64,
            },
          },
        ],
      },
    ],
  })
  if (!response.ok) throw await openAiResponseError(response)
  const json = (await response.json()) as OpenAiChatResponse
  if (json.error?.message) throw new Error('OpenAI error: ' + json.error.message)
  return {
    text: extractOpenAiText(json.choices?.[0]?.message),
    provider: selection.provider,
    model: selection.model,
  }
}

// ---------------------------------------------------------------------------
// Streaming chat
// ---------------------------------------------------------------------------

type AiStreamEventMap = {
  connect: []
  text: [string]
  end: []
  error: [unknown]
  abort: []
}

type AiStreamListener<K extends keyof AiStreamEventMap> = (
  ...args: AiStreamEventMap[K]
) => void

export class AiTextStream {
  private listeners = new Map<string, Set<(...args: unknown[]) => void>>()
  private readonly abortController = new AbortController()
  private started = false
  private aborted = false
  private finished = false
  private abortHandler?: () => void

  constructor(
    private readonly starter: (stream: AiTextStream, signal: AbortSignal) => Promise<void> | void,
  ) {}

  on<K extends keyof AiStreamEventMap>(event: K, listener: AiStreamListener<K>): this {
    const set = this.listeners.get(event) ?? new Set<(...args: unknown[]) => void>()
    set.add(listener as (...args: unknown[]) => void)
    this.listeners.set(event, set)
    this.ensureStarted()
    return this
  }

  emit<K extends keyof AiStreamEventMap>(event: K, ...args: AiStreamEventMap[K]): void {
    const set = this.listeners.get(event)
    if (!set) return
    for (const listener of [...set]) {
      try {
        listener(...args)
      } catch (error) {
        console.error('[ai] Stream listener failed:', error)
      }
    }
  }

  setAbortHandler(handler: () => void): void {
    this.abortHandler = handler
  }

  get signal(): AbortSignal {
    return this.abortController.signal
  }

  isAborted(): boolean {
    return this.aborted
  }

  markFinished(): void {
    this.finished = true
    this.emit('end')
  }

  markErrored(error: unknown): void {
    if (this.finished) return
    this.finished = true
    this.emit('error', error)
  }

  private ensureStarted(): void {
    if (this.started) return
    this.started = true
    queueMicrotask(() => {
      if (this.aborted || this.finished) return
      Promise.resolve()
        .then(() => this.starter(this, this.abortController.signal))
        .catch((error) => {
          if (this.aborted || this.finished) return
          this.markErrored(error)
        })
    })
  }

  abort(): void {
    if (this.aborted) return
    this.aborted = true
    try {
      this.abortController.abort()
    } catch {
      // Ignore abort failures.
    }
    try {
      this.abortHandler?.()
    } catch {
      // Ignore provider abort failures.
    }
    this.emit('abort')
  }
}

async function consumeOpenAiStream(
  stream: AiTextStream,
  response: Response,
): Promise<void> {
  if (!response.body) {
    throw new Error('OpenAI returned an empty response stream.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let done = false

  const handleLine = (line: string): boolean => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith(':')) return false
    if (!trimmed.startsWith('data:')) return false
    const data = trimmed.slice(5).trim()
    if (!data) return false
    if (data === '[DONE]') return true
    let parsed: {
      error?: { message?: string }
      choices?: { delta?: { content?: string | OpenAiContentPart[] | null } }[]
    }
    try {
      parsed = JSON.parse(data)
    } catch {
      return false
    }
    if (parsed.error?.message) {
      throw new Error('OpenAI stream error: ' + parsed.error.message)
    }
    const delta = parsed.choices?.[0]?.delta?.content
    let text = ''
    if (typeof delta === 'string') text = delta
    else if (Array.isArray(delta)) {
      text = delta.map((part) => (part && typeof part.text === 'string' ? part.text : '')).join('')
    }
    if (text) stream.emit('text', text)
    return false
  }

  while (!done) {
    const chunk = await reader.read()
    if (chunk.done) break
    buffer += decoder.decode(chunk.value, { stream: true })
    let newlineIndex = buffer.indexOf('\n')
    while (newlineIndex >= 0) {
      const line = buffer.slice(0, newlineIndex)
      buffer = buffer.slice(newlineIndex + 1)
      if (handleLine(line)) {
        done = true
        break
      }
      newlineIndex = buffer.indexOf('\n')
    }
  }
  if (!done && buffer.trim()) handleLine(buffer)
  try {
    await reader.cancel()
  } catch {
    // Stream already closed.
  }
}

export async function streamAiChat(input: {
  system: string
  messages: AiChatMessage[]
  maxTokens?: number
  task?: AiTask
  selection?: AiSelection | null
}): Promise<AiTextStream> {
  const selection =
    input.selection === undefined
      ? await resolveAiSelection(input.task || 'chat')
      : input.selection
  if (!selection) throw new Error(AI_NOT_CONFIGURED_MESSAGE)
  const maxTokens = input.maxTokens ?? 1400

  if (selection.provider === 'anthropic') {
    return new AiTextStream((stream, signal) => {
      if (signal.aborted) return
      const sdkStream = getAnthropicClient().messages.stream(
        {
          model: selection.model,
          max_tokens: maxTokens,
          system: input.system,
          messages: input.messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        },
        { timeout: 20_000, maxRetries: 0 },
      )
      stream.setAbortHandler(() => {
        try {
          sdkStream.abort()
        } catch {
          // Ignore abort errors from the SDK.
        }
      })
      sdkStream.on('connect', () => stream.emit('connect'))
      sdkStream.on('text', (text) => stream.emit('text', text))
      sdkStream.on('end', () => stream.markFinished())
      sdkStream.on('error', (error) => stream.markErrored(error))
      sdkStream.on('abort', () => {
        if (!stream.isAborted()) stream.emit('abort')
      })
    })
  }

  return new AiTextStream(async (stream, signal) => {
    const response = await callOpenAiChat({
      model: selection.model,
      maxTokens,
      stream: true,
      signal,
      messages: [
        { role: 'system', content: input.system },
        ...input.messages.map((message) => ({ role: message.role, content: message.content })),
      ],
    })
    if (!response.ok) throw await openAiResponseError(response)
    if (signal.aborted) return
    stream.emit('connect')
    await consumeOpenAiStream(stream, response)
    if (!signal.aborted) stream.markFinished()
  })
}
