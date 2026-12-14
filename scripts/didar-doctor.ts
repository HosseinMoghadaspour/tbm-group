import 'dotenv/config'

import {
  didarConfig,
  findDidarPerson,
  getDidarPipelines,
  getDidarUsers,
  resolveDidarOwnerId,
} from '../src/lib/integrations/didar'

const phone = process.argv[2]?.trim()

const main = async () => {
  const config = didarConfig()
  if (!config.apiKey) {
    console.error('DIDAR_API_KEY is not set in .env')
    process.exitCode = 1
    return
  }

  console.log('Base URL:', config.baseUrl)
  console.log('')

  const users = await getDidarUsers()
  console.log('Users:')
  for (const user of users || []) {
    console.log(
      `- ${user.DisplayName || '-'} | UserId=${user.UserId || user.Id || '-'} | owner=${user.IsOwner ? 'yes' : 'no'} | disabled=${user.IsDisabled ? 'yes' : 'no'}`,
    )
  }

  console.log('')
  console.log('Resolved owner id:', await resolveDidarOwnerId())

  const pipelines = await getDidarPipelines()
  console.log('')
  console.log('Deal pipelines:')
  for (const pipeline of pipelines || []) {
    console.log(`- ${pipeline.Title || '-'} | PipelineId=${pipeline.Id}`)
    for (const stage of pipeline.Stages || []) {
      console.log(`    - ${stage.Title || '-'} | PipelineStageId=${stage.Id}`)
    }
  }

  if (!config.pipelineId || !config.pipelineStageId) {
    console.log('')
    console.log(
      'Deal creation is disabled. Set DIDAR_PIPELINE_ID and DIDAR_PIPELINE_STAGE_ID to create deals.',
    )
  }

  if (phone) {
    console.log('')
    console.log('Phone lookup:', phone)
    const match = await findDidarPerson({ id: 'doctor', name: '', phone })
    if (!match) {
      console.log('No matching Didar contact was found for this phone.')
    } else {
      console.log(
        `Matched by ${match.matchedBy}: ${match.person.DisplayName || '-'} | Id=${match.person.Id}${match.ambiguous ? ' (multiple matches)' : ''}`,
      )
    }
  }

  process.exit(0)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
