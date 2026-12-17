import 'dotenv/config'

import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import {
  PRIVATE_CONTENT_ASSET_DIRECTORY,
  resolvePrivateContentAssetPath,
  savePrivateContentAsset,
} from '../src/lib/content-automation/publish-assets'

type LegacyMediaDocument = {
  id: number
  filename?: string | null
  mimeType?: string | null
  alt?: string | null
  url?: string | null
}

type LegacyPrivateAssetDocument = {
  id: number
  filename?: string | null
  mimeType?: string | null
  alt?: string | null
  assetType?: 'cover' | 'presentation' | null
  blobPathname?: string | null
}

type Counters = {
  found: number
  migrated: number
  alreadyStored: number
  missing: number
  failed: number
}

const APPLY = process.argv.includes('--apply')
const MAX_FILE_BYTES = 1024 * 1024 * 1024
const PAGE_SIZE = 100

function safeFilePath(directory: string, filename: string): string {
  const basename = path.basename(filename)
  if (!filename || basename !== filename || basename === '.' || basename === '..') {
    throw new Error('Unsafe filename in Payload metadata: ' + filename)
  }

  const resolvedDirectory = path.resolve(directory)
  const resolvedFile = path.resolve(resolvedDirectory, basename)
  if (!resolvedFile.startsWith(resolvedDirectory + path.sep)) {
    throw new Error('File path is outside the configured legacy directory.')
  }
  return resolvedFile
}

async function findAll<T extends { id: number }>(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection: 'media' | 'content-automation-assets',
): Promise<T[]> {
  const documents: T[] = []
  let page = 1

  while (true) {
    const result = await payload.find({
      collection,
      depth: 0,
      limit: PAGE_SIZE,
      page,
      pagination: true,
      overrideAccess: true,
    } as never)

    documents.push(...(result.docs as unknown as T[]))
    if (!result.hasNextPage) break
    page += 1
  }

  return documents
}

async function main() {
  const mediaDirectory = path.resolve(
    process.env.LEGACY_MEDIA_DIR?.trim() || path.join(process.cwd(), 'public/media'),
  )

  if (APPLY) {
    if (!process.env.MEDIA_BLOB_READ_WRITE_TOKEN?.trim()) {
      throw new Error('MEDIA_BLOB_READ_WRITE_TOKEN is required to migrate public media.')
    }
    if (!process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN?.trim()) {
      throw new Error('PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN is required to migrate private AI assets.')
    }
  }

  console.info(APPLY ? 'Applying legacy media migration.' : 'Dry run: no files will be uploaded or changed.')
  console.info('Legacy public media directory: ' + mediaDirectory)
  console.info('Legacy private AI media directory: ' + PRIVATE_CONTENT_ASSET_DIRECTORY)

  const payload = await getPayload({ config })
  const mediaCounters: Counters = { found: 0, migrated: 0, alreadyStored: 0, missing: 0, failed: 0 }
  const privateCounters: Counters = { found: 0, migrated: 0, alreadyStored: 0, missing: 0, failed: 0 }

  const mediaDocuments = await findAll<LegacyMediaDocument>(payload, 'media')
  mediaCounters.found = mediaDocuments.length

  for (const media of mediaDocuments) {
    const filename = media.filename?.trim()
    if (!filename) {
      mediaCounters.missing += 1
      continue
    }

    if (media.url?.includes('.blob.vercel-storage.com')) {
      mediaCounters.alreadyStored += 1
      continue
    }

    let filePath: string
    try {
      filePath = safeFilePath(mediaDirectory, filename)
      const info = await stat(filePath)
      if (!info.isFile() || info.size === 0 || info.size > MAX_FILE_BYTES) {
        throw new Error('File is empty or exceeds the 1 GiB migration limit.')
      }

      console.info((APPLY ? 'Upload' : 'Would upload') + ' public media #' + media.id + ': ' + filename + ' (' + info.size + ' bytes)')
      if (!APPLY) continue

      const data = await readFile(filePath)
      await payload.update({
        collection: 'media',
        id: media.id,
        overrideAccess: true,
        data: { alt: media.alt || filename },
        file: {
          name: filename,
          data,
          mimetype: media.mimeType || 'application/octet-stream',
          size: data.byteLength,
        },
      } as never)
      mediaCounters.migrated += 1
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
        mediaCounters.missing += 1
        console.warn('Missing public media #' + media.id + ': ' + filename)
      } else {
        mediaCounters.failed += 1
        console.error('Failed public media #' + media.id + ': ' + (error instanceof Error ? error.message : 'unknown error'))
      }
    }
  }

  const privateDocuments = await findAll<LegacyPrivateAssetDocument>(payload, 'content-automation-assets')
  privateCounters.found = privateDocuments.length

  for (const asset of privateDocuments) {
    if (asset.blobPathname) {
      privateCounters.alreadyStored += 1
      continue
    }

    const filename = asset.filename?.trim()
    if (!filename || !asset.assetType) {
      privateCounters.missing += 1
      continue
    }

    try {
      const filePath = resolvePrivateContentAssetPath(filename)
      const info = await stat(filePath)
      if (!info.isFile() || info.size === 0 || info.size > MAX_FILE_BYTES) {
        throw new Error('Private file is empty or exceeds the 1 GiB migration limit.')
      }

      console.info((APPLY ? 'Upload' : 'Would upload') + ' private AI asset #' + asset.id + ': ' + filename + ' (' + info.size + ' bytes)')
      if (!APPLY) continue

      const data = await readFile(filePath)
      await savePrivateContentAsset(payload, {
        filename,
        alt: asset.alt || filename,
        assetType: asset.assetType,
        data,
        mimetype: asset.mimeType || 'application/octet-stream',
      })
      privateCounters.migrated += 1
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
        privateCounters.missing += 1
        console.warn('Missing private AI asset #' + asset.id + ': ' + filename)
      } else {
        privateCounters.failed += 1
        console.error('Failed private AI asset #' + asset.id + ': ' + (error instanceof Error ? error.message : 'unknown error'))
      }
    }
  }

  console.info('\nMigration summary')
  console.info('Public media: ' + JSON.stringify(mediaCounters))
  console.info('Private AI assets: ' + JSON.stringify(privateCounters))

  if (mediaCounters.failed + privateCounters.failed > 0) {
    process.exitCode = 1
  }
  if (!APPLY) {
    console.info('\nRun with --apply to upload the files. Source files are intentionally retained.')
  } else {
    console.info('\nUploads completed. Verify the site and admin media before removing any legacy files.')
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Legacy media migration failed.')
  process.exitCode = 1
})
