import 'dotenv/config'
import { getPayload } from 'payload'
import config from './src/payload.config'

const payload = await getPayload({ config })

const email = 'design-review@tbm.local'
const existing = await payload.find({
  collection: 'users',
  where: { email: { equals: email } },
  limit: 1,
  overrideAccess: true,
})

if (!existing.docs[0]) {
  await payload.create({
    collection: 'users',
    data: {
      email,
      password: 'ReviewPass123!',
      name: 'Design Review',
    },
  })
  console.log('created')
} else {
  console.log('exists')
}

process.exit(0)
