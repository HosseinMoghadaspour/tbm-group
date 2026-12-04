import canUseDOM from './canUseDOM'

const isLocalURL = (value: string) => /(?:localhost|127\.0\.0\.1)(?::\d+)?/i.test(value)

export const getServerSideURL = () => {
  const configuredURL = process.env.NEXT_PUBLIC_SERVER_URL?.trim()
  if (configuredURL && !isLocalURL(configuredURL)) return configuredURL.replace(/\\/+$/, '')

  const vercelURL = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercelURL) return (vercelURL.startsWith('http') ? vercelURL : 'https://' + vercelURL).replace(/\\/+$/, '')

  // Keep canonical URLs and structured data on the public domain when running
  // locally or when the deployment URL has not been configured.
  return 'https://tbmgroup.ir'
}

export const getClientSideURL = () => {
  if (canUseDOM) {
    const protocol = window.location.protocol
    const domain = window.location.hostname
    const port = window.location.port

    return `${protocol}//${domain}${port ? `:${port}` : ''}`
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }

  return process.env.NEXT_PUBLIC_SERVER_URL || ''
}
