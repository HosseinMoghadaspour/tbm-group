import styles from './DepthDecor.module.css'

type DepthDecorProps = {
  className?: string
  /** orbit: rings and grid only; tiles: adds stacked glass tiles; both: rings + tiles. */
  variant?: 'orbit' | 'tiles' | 'both'
  /** Which side of the container hosts the 3D tiles. */
  side?: 'start' | 'end' | 'both'
  /** Limit the scene to the top 480px of a tall page container. */
  bounded?: boolean
}

/**
 * Decorative CSS-only 3D depth scene for page headers and sections.
 *
 * Everything is server-rendered with transform/opacity animations only, so it
 * adds no client JavaScript, no images and no layout shift. The scene is
 * aria-hidden, pointer-events free, hidden on small screens, and stops moving
 * for visitors who prefer reduced motion.
 */
export function DepthDecor({ className, variant = 'both', side = 'end', bounded = false }: DepthDecorProps) {
  const classes = [styles.scene, styles[variant], styles[side], bounded ? styles.bounded : '', className]
    .filter(Boolean)
    .join(' ')

  const renderTiles = (position: 'start' | 'end') => (
    <div className={`${styles.tileStack} ${position === 'start' ? styles.stackStart : styles.stackEnd}`}>
      <span className={`${styles.tile} ${styles.tileBack}`}>
        <i />
        <i />
      </span>
      <span className={`${styles.tile} ${styles.tileMain}`}>
        <b />
        <i />
        <i />
        <i />
      </span>
      <span className={`${styles.tile} ${styles.tileFront}`}>
        <i />
        <i />
      </span>
    </div>
  )

  return (
    <div className={classes} aria-hidden="true">
      <span className={styles.floor} />
      <span className={styles.ringA} />
      <span className={styles.ringB} />
      <span className={styles.ringC} />
      <span className={styles.orbA} />
      <span className={styles.orbB} />
      {variant !== 'orbit' && (side === 'start' || side === 'both') ? renderTiles('start') : null}
      {variant !== 'orbit' && (side === 'end' || side === 'both') ? renderTiles('end') : null}
    </div>
  )
}
