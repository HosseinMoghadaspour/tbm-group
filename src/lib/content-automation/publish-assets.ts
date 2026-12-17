import { del, get, put } from '@vercel/blob'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'

export const PRIVATE_CONTENT_ASSET_DIRECTORY = path.resolve(
  process.cwd(),
  'private/content-automation-assets',
)

export const PRIVATE_CONTENT_ASSET_PREFIX = 'content-automation-assets/'

export type ContentAssetType = 'cover' | 'presentation'

type PrivateAssetInput = {
  filename: string
  alt: string
  assetType: ContentAssetType
  data: Buffer
  mimetype: string
}

type PrivateAssetDocument = {
  id: number
  filename?: string | null
  alt?: string | null
  mimeType?: string | null
  filesize?: number | null
  blobPathname?: string | null
  assetType?: ContentAssetType | null
}

const MAX_PRIVATE_ASSET_BYTES = 100 * 1024 * 1024

function privateBlobToken(): string | null {
  const token = process.env.PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN?.trim()
  if (token) return token
  if (process.env.VERCEL === '1') {
    throw new Error('PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN is required on Vercel; refusing to store unapproved AI files on ephemeral disk.')
  }
  return null
}

/**
 * Resolve only a single legacy local filename inside the private development
 * directory. This is retained for local development and pre-Blob records only.
 */
export function resolvePrivateContentAssetPath(filename: string): string {
  const safeFilename = path.basename(filename)
  if (!filename || safeFilename !== filename || safeFilename === '.' || safeFilename === '..') {
    throw new Error('Invalid private content asset filename.')
  }

  const resolved = path.resolve(PRIVATE_CONTENT_ASSET_DIRECTORY, safeFilename)
  if (!resolved.startsWith(PRIVATE_CONTENT_ASSET_DIRECTORY + path.sep)) {
    throw new Error('Private content asset path is outside the storage directory.')
  }

  return resolved
}

/**
 * Store a new AI-generated binary in the private Blob store (or the private
 * local folder in development) and persist only its metadata in Payload.
 */
export async function savePrivateContentAsset(
  payload: Payload,
  input: PrivateAssetInput,
): Promise<PrivateAssetDocument> {
  const safeFilename = path.basename(input.filename)
  if (!safeFilename || safeFilename !== input.filename || safeFilename === '.' || safeFilename === '..') {
    throw new Error('Invalid private content asset filename.')
  }
  if (!input.data.byteLength || input.data.byteLength > MAX_PRIVATE_ASSET_BYTES) {
    throw new Error('Private content asset is empty or exceeds the 100 MiB limit.')
  }

  const existing = await payload.find({
    collection: 'content-automation-assets',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { filename: { equals: safeFilename } },
  })

  const token = privateBlobToken()
  let blobPathname: string | null = null

  if (token) {
    const blob = await put(PRIVATE_CONTENT_ASSET_PREFIX + safeFilename, input.data, {
      access: 'private',
      token,
      contentType: input.mimetype,
      // Every revision gets a new immutable pathname. If the DB update fails,
      // cleanup can safely delete only this new object, never the prior asset.
      addRandomSuffix: true,
    })
    blobPathname = blob.pathname
  } else {
    await mkdir(PRIVATE_CONTENT_ASSET_DIRECTORY, { recursive: true })
    await writeFile(resolvePrivateContentAssetPath(safeFilename), input.data)
  }

  const data = {
    filename: safeFilename,
    alt: input.alt,
    assetType: input.assetType,
    mimeType: input.mimetype,
    filesize: input.data.byteLength,
    blobPathname,
  }

  try {
    if (existing.docs[0]) {
      return await payload.update({
        collection: 'content-automation-assets',
        id: existing.docs[0].id,
        overrideAccess: true,
        data,
      }) as unknown as PrivateAssetDocument
    }

    return await payload.create({
      collection: 'content-automation-assets',
      overrideAccess: true,
      data,
    }) as unknown as PrivateAssetDocument
  } catch (error) {
    if (token && blobPathname) {
      await del(blobPathname, { token }).catch(() => undefined)
    }
    throw error
  }
}

async function readPrivateAsset(asset: PrivateAssetDocument): Promise<Buffer> {
  if (asset.blobPathname) {
    if (!asset.blobPathname.startsWith(PRIVATE_CONTENT_ASSET_PREFIX)) {
      throw new Error('Private content asset has an invalid Blob pathname.')
    }

    const token = privateBlobToken()
    if (!token) throw new Error('Private Blob storage is not configured for this asset.')

    const result = await get(asset.blobPathname, { access: 'private', token })
    if (!result || result.statusCode !== 200 || !result.stream) {
      throw new Error('The private AI asset could not be retrieved from Blob storage.')
    }

    const bytes = Buffer.from(await new Response(result.stream).arrayBuffer())
    if (!bytes.byteLength || bytes.byteLength > MAX_PRIVATE_ASSET_BYTES) {
      throw new Error('Private content asset is empty or exceeds the 100 MiB limit.')
    }
    return bytes
  }

  // Existing local assets can still be promoted in a non-serverless deployment.
  // Vercel must never fall back to a local/ephemeral path.
  if (process.env.VERCEL === '1') {
    throw new Error('This legacy private AI asset has no Blob pathname. Migrate it from the previous host before approving it.')
  }
  if (!asset.filename) throw new Error('Private content asset has no filename.')
  const bytes = await readFile(resolvePrivateContentAssetPath(asset.filename))
  if (!bytes.byteLength || bytes.byteLength > MAX_PRIVATE_ASSET_BYTES) {
    throw new Error('Private content asset is empty or exceeds the 100 MiB limit.')
  }
  return bytes
}

/**
 * Promote a private AI asset into public Media only after the editorial
 * approval hook explicitly calls this function. Private Blob data is never
 * exposed through a public URL.
 */
export async function publishPrivateContentAsset(
  payload: Payload,
  assetId: number,
  expectedType: ContentAssetType,
): Promise<number> {
  const asset = await payload.findByID({
    collection: 'content-automation-assets',
    id: assetId,
    depth: 0,
    overrideAccess: true,
  }) as unknown as PrivateAssetDocument

  if (asset.assetType !== expectedType) {
    throw new Error('Private content asset ' + assetId + ' is not a ' + expectedType + ' asset.')
  }

  const filename = asset.filename
  if (!filename) throw new Error('Private content asset ' + assetId + ' has no filename.')

  const data = await readPrivateAsset(asset)
  const file = {
    name: filename,
    data,
    mimetype: asset.mimeType || 'application/octet-stream',
    size: data.byteLength,
  }
  const mediaData = { alt: asset.alt || filename }

  const existing = await payload.find({
    collection: 'media',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { filename: { equals: filename } },
  })

  const publicMedia = existing.docs[0]
    ? await payload.update({
        collection: 'media',
        id: existing.docs[0].id,
        overrideAccess: true,
        data: mediaData,
        file,
      })
    : await payload.create({
        collection: 'media',
        overrideAccess: true,
        data: mediaData,
        file,
      })

  return Number(publicMedia.id)
}
