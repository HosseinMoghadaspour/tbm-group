import 'dotenv/config'

import {
  getTelefonchiServices,
  telefonchiBaseUrl,
  telefonchiConfig,
} from '../src/lib/integrations/telefonchi'

const line = (label: string, value: string) => console.log('  ' + label.padEnd(12) + value)

async function main() {
  const { token, serviceId, extension } = telefonchiConfig()

  console.log('\nTelefonchi configuration check\n')
  line('Base URL', telefonchiBaseUrl())
  line('Token', token ? 'set' : 'MISSING')
  line('Service id', serviceId || 'MISSING')
  line('Extension', extension || 'MISSING (click-to-call will fail)')

  if (!token) {
    console.error(
      '\nSet TELEFONCHI_WEBSERVICE_TOKEN in .env (panel.telefonchy.com/my/webservice), then run this command again.',
    )
    process.exitCode = 1
    return
  }

  try {
    const services = await getTelefonchiServices()
    if (!services.length) {
      console.error('\nThe token is valid but no service is assigned to it.')
      process.exitCode = 1
      return
    }

    console.log('\nServices available to this token:')
    for (const service of services) {
      const selected = service.service_id === serviceId ? '  <- selected' : ''
      console.log('\n  service_id: ' + service.service_id + selected)
      if (service.trunks?.length) {
        console.log('    trunks:')
        for (const trunk of service.trunks) {
          console.log('      - ' + (trunk.number || trunk.id || 'unknown'))
        }
      }
      if (service.extens?.length) {
        console.log('    extensions:')
        for (const item of service.extens) {
          const picked = item.number === extension ? '  <- selected' : ''
          console.log('      - ' + (item.number || '?') + (item.name ? ' (' + item.name + ')' : '') + picked)
        }
      }
    }

    const selectedService = services.find((service) => service.service_id === serviceId)
    if (!selectedService) {
      console.warn(
        '\nTELEFONCHI_SERVICE_ID is empty or not in the list above. Copy one of the service_id values into .env.',
      )
      process.exitCode = 1
      return
    }

    const extensionExists = selectedService.extens?.some((item) => item.number === extension)
    if (!extensionExists) {
      console.warn(
        '\nTELEFONCHI_EXTENSION is empty or not part of the selected service. Copy an extension number into .env.',
      )
      process.exitCode = 1
      return
    }

    console.log(
      '\nReady. Restart the app, open Sales & CRM -> Phone calls, and click "Sync calls".',
    )
  } catch (error) {
    console.error(
      '\nTelefonchi request failed:',
      error instanceof Error ? error.message : error,
    )
    process.exitCode = 1
  }
}

void main()
