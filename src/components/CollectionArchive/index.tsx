import type { FC } from 'react'
import { cn } from '@/utilities/ui'
import { Card, type CardPostData } from '@/components/Card'

export type Props = { posts: CardPostData[] }

export const CollectionArchive: FC<Props> = ({ posts }) => (
  <div className={cn('w-full')}>
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" data-motion="stagger">
      {posts?.map((post, index) =>
        typeof post === 'object' && post !== null ? (
          <Card
            className="h-full"
            doc={post}
            relationTo="posts"
            showCategories
            key={String(post.slug || index)}
          />
        ) : null,
      )}
    </div>
  </div>
)
