declare global {
  namespace NodeJS {
    interface ProcessEnv {
      PAYLOAD_SECRET: string
      DATABASE_URL: string
      REDIS_URL: string
      ANTHROPIC_API_KEY: string
      ANTHROPIC_BASE_URL?: string
      CHAT_MODEL?: string
      OPENAI_API_KEY?: string
      NEXT_PUBLIC_SERVER_URL: string
      VERCEL_PROJECT_PRODUCTION_URL: string
      CONTENT_AUTOMATION_ENABLED?: string
      CONTENT_AUTOMATION_SCHEDULER_INSTANCE?: string
      CONTENT_AI_MODEL?: string
      CONTENT_AI_MAX_TOKENS?: string
      CONTENT_IMAGE_MODEL?: string
    }
  }
}

// If this file has no import/export statements (i.e. it is a script)
// convert it into a module by adding an empty export statement.
export {}
