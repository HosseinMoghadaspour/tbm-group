import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'

export const PRIVATE_CONTENT_ASSET_DIRECTORY = path.resolve(
  process.cwd(),
  'private/content-automation-assets',
)

export type ContentAssetType = 'cover' | 'presentation'

type PrivateAssetDocument = {
  id: number
  filename?: string | null
  alt?: string | null
  mimeType?: string | null
  assetType?: ContentAssetType | null
}

/**
 * Resolve only a single stored filename inside the private content-assets
 * directory. This prevents a malformed CMS document from reading arbitrary
 * files on the application host.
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
 * Promote a private AI asset into the public Media collection only after the
 * editorial approval hook explicitly calls this function.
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

  const data = await readFile(resolvePrivateContentAssetPath(filename))
  if (data.byteLength === 0) throw new Error('Private content asset ' + assetId + ' is empty.')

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
