export type PublishTarget =
  | 'instagram-story'
  | 'instagram-post'
  | 'rubika'
  | 'bale'
  | 'eitaa'
  | 'telegram'
  | 'telegram-story'
  | 'whatsapp'

export const PUBLISH_TARGETS: PublishTarget[] = [
  'instagram-story',
  'instagram-post',
  'eitaa',
  'telegram',
  'telegram-story',
  'bale',
  'whatsapp',
  'rubika',
]

export const isPublishTarget = (value: unknown): value is PublishTarget =>
  typeof value === 'string' && (PUBLISH_TARGETS as string[]).includes(value)

/**
 * Fields on the `videos` collection that decide whether a destination is
 * allowed for a specific video. Values are treated as enabled unless `false`,
 * so older documents keep working without a data migration.
 */
export const TARGET_FIELD_BY_TARGET: Record<PublishTarget, string> = {
  'instagram-story': 'storyEnabled',
  'instagram-post': 'postEnabled',
  rubika: 'destinationRubika',
  bale: 'destinationBale',
  eitaa: 'destinationEitaa',
  telegram: 'destinationTelegram',
  'telegram-story': 'destinationTelegramStory',
  whatsapp: 'destinationWhatsapp',
}

export const targetEnabledForVideo = (
  video: Record<string, unknown> | null | undefined,
  target: PublishTarget,
): boolean => {
  if (!video) return true
  return video[TARGET_FIELD_BY_TARGET[target]] !== false
}
