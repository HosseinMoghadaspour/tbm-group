import styles from './wave.module.css'

const labels = {
  fa: ['برق ناپایدار', 'برق تثبیت‌شده'],
  en: ['Unstable power', 'Stabilized power'],
  ar: ['كهرباء غير مستقرة', 'كهرباء مستقرة'],
}

/** A noisy supply settling into a clean sine wave: what a stabilizer does. */
export function VoltageWave({ locale }: { locale: keyof typeof labels }) {
  const [before, after] = labels[locale] ?? labels.fa

  return (
    // Signal flows left to right in every language.
    <figure className={styles.wave} dir="ltr" aria-label={before + ' → ' + after}>
      <svg viewBox="0 0 480 56" aria-hidden="true">
        <path
          className={styles.noisy}
          pathLength={1}
          d="M2 30 L14 12 L22 41 L31 22 L38 50 L50 8 L58 34 L69 19 L77 47 L90 15 L99 38 L110 6 L121 44 L133 24 L144 36 L156 18 L168 40 L180 28"
        />
        <path
          className={styles.clean}
          pathLength={1}
          d="M180 28 C192 6 208 6 220 28 S248 50 260 28 S288 6 300 28 S328 50 340 28 S368 6 380 28 S408 50 420 28 S448 6 460 28 L478 28"
        />
      </svg>
      <figcaption>
        <span>{before}</span>
        <span>{after}</span>
      </figcaption>
    </figure>
  )
}
