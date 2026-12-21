'use client'

import { useId, useState } from 'react'
import { ArrowUpLeft, Gauge, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import styles from './power-demo.module.css'

type PowerDemoCopy = {
  eyebrow: string
  title: string
  intro: string
  inputLabel: string
  inputHint: string
  outputLabel: string
  outputValue: string
  stable: string
  deviationLabel: string
  status: {
    low: string
    high: string
    normal: string
  }
  cta: string
  disclaimer: string
}

const copy: Record<Locale, PowerDemoCopy> = {
  fa: {
    eyebrow: 'آزمایشگاه کیفیت برق',
    title: 'تأثیر تثبیت ولتاژ را زنده ببینید',
    intro:
      'ولتاژ ورودی شبکه را کم و زیاد کنید؛ خروجی تثبیت‌شده را همان‌طور پایدار روی ۲۲۰ ولت ببینید.',
    inputLabel: 'ولتاژ ورودی شبکه',
    inputHint: 'اسلایدر را حرکت دهید',
    outputLabel: 'خروجی تثبیت‌شده',
    outputValue: '۲۲۰ ولت ± ۱٪',
    stable: 'پایدار',
    deviationLabel: 'اختلاف با ولتاژ نامی',
    status: {
      low: 'افت ولتاژ ورودی',
      high: 'اضافه ولتاژ ورودی',
      normal: 'نزدیک ولتاژ نامی',
    },
    cta: 'مشاهده استابلایزرها',
    disclaimer: 'خروجی نمونه برای استابلایزر ۲۲۰ ولت است؛ محدوده واقعی به مدل و تنظیمات دستگاه بستگی دارد.',
  },
  en: {
    eyebrow: 'POWER QUALITY LAB',
    title: 'See voltage stabilization in action',
    intro:
      'Move the input voltage up or down and watch the regulated output stay steady at 220 V.',
    inputLabel: 'Grid input voltage',
    inputHint: 'Drag the slider',
    outputLabel: 'Stabilized output',
    outputValue: '220 V ± 1%',
    stable: 'Stable',
    deviationLabel: 'Difference from nominal',
    status: {
      low: 'Input undervoltage',
      high: 'Input overvoltage',
      normal: 'Near nominal voltage',
    },
    cta: 'Explore stabilizers',
    disclaimer: 'Example output for a 220 V stabilizer; the actual range depends on the model and settings.',
  },
  ar: {
    eyebrow: 'مختبر جودة الطاقة',
    title: 'شاهد تأثير تثبيت الجهد مباشرة',
    intro: 'حرّك جهد الدخل صعوداً وهبوطاً ولاحظ بقاء الخرج المنظّم ثابتاً عند 220 فولت.',
    inputLabel: 'جهد دخول الشبكة',
    inputHint: 'حرّك المؤشر',
    outputLabel: 'الخرج المنظّم',
    outputValue: '220 فولت ± 1٪',
    stable: 'مستقر',
    deviationLabel: 'الفرق عن الجهد الاسمي',
    status: {
      low: 'انخفاض جهد الدخل',
      high: 'ارتفاع جهد الدخل',
      normal: 'قريب من الجهد الاسمي',
    },
    cta: 'استكشف مثبتات الجهد',
    disclaimer: 'خرج تجريبي لمثبت جهد 220 فولت؛ النطاق الفعلي يعتمد على الطراز والإعدادات.',
  },
}

const WIDTH = 320
const HEIGHT = 90
const MID = HEIGHT / 2

function buildWave(kind: 'input' | 'clean', voltage: number): string {
  const steps = 90
  const points: string[] = []

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const x = 4 + t * (WIDTH - 8)
    const angle = t * Math.PI * 6
    let y: number

    if (kind === 'clean') {
      y = MID - Math.sin(angle) * 24
    } else {
      const deviation = (voltage - 220) / 55
      const amplitude = 25 + deviation * 9
      const noise =
        Math.sin(t * 94 + voltage * 0.17) * 7 * (0.2 + Math.abs(deviation)) +
        Math.sin(t * 37 + 1.4) * 4 * Math.abs(deviation)
      y = MID - Math.sin(angle) * amplitude - noise
    }

    points.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }

  return 'M' + points.join(' L')
}

export function PowerDemo({ locale }: { locale: Locale }) {
  const t = copy[locale] ?? copy.fa
  const sliderId = useId()
  const [inputVoltage, setInputVoltage] = useState(195)
  const digitLocale = locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar-EG' : 'en-US'
  const format = (value: number) => new Intl.NumberFormat(digitLocale).format(value)

  const deviation = Math.abs(220 - inputVoltage)
  const statusKey = inputVoltage < 210 ? 'low' : inputVoltage > 230 ? 'high' : 'normal'
  const inputPath = buildWave('input', inputVoltage)
  const outputPath = buildWave('clean', 220)

  return (
    <section className={styles.demo} aria-labelledby="power-demo-title" data-motion="reveal">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>
          <SlidersHorizontal size={15} aria-hidden="true" />
          {t.eyebrow}
        </p>
        <h2 id="power-demo-title">{t.title}</h2>
        <p className={styles.intro}>{t.intro}</p>
        <Link className={styles.cta} href="/products">
          {t.cta}
          <ArrowUpLeft size={15} aria-hidden="true" />
        </Link>
        <p className={styles.disclaimer}>{t.disclaimer}</p>
      </div>

      <div className={styles.lab}>
        <div className={styles.waves}>
          <div className={`${styles.waveCard} ${styles.inputCard}`}>
            <div className={styles.waveHead}>
              <span>
                <Gauge size={15} aria-hidden="true" />
                {t.inputLabel}
              </span>
              <strong>
                {format(inputVoltage)} <small>{locale === 'en' ? 'V' : 'ولت'}</small>
              </strong>
            </div>
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.waveSvg} aria-hidden="true">
              <line x1="4" y1={MID} x2={WIDTH - 4} y2={MID} className={styles.axis} />
              <path d={inputPath} className={styles.inputWave} />
            </svg>
            <div className={styles.waveFoot}>
              <span className={`${styles.status} ${styles['status_' + statusKey]}`}>
                <i aria-hidden="true" />
                {t.status[statusKey]}
              </span>
              <span>
                {t.deviationLabel}: {format(deviation)} {locale === 'en' ? 'V' : 'ولت'}
              </span>
            </div>
          </div>

          <div className={`${styles.waveCard} ${styles.outputCard}`}>
            <div className={styles.waveHead}>
              <span>
                <ShieldCheck size={15} aria-hidden="true" />
                {t.outputLabel}
              </span>
              <strong>
                {format(220)} <small>{locale === 'en' ? 'V' : 'ولت'}</small>
              </strong>
            </div>
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.waveSvg} aria-hidden="true">
              <line x1="4" y1={MID} x2={WIDTH - 4} y2={MID} className={styles.axis} />
              <path d={outputPath} className={styles.outputWave} />
            </svg>
            <div className={styles.waveFoot}>
              <span className={`${styles.status} ${styles.status_stable}`}>
                <i aria-hidden="true" />
                {t.stable}
              </span>
              <span>{t.outputValue}</span>
            </div>
          </div>
        </div>

        <div className={styles.control}>
          <label htmlFor={sliderId}>{t.inputLabel}</label>
          <input
            id={sliderId}
            type="range"
            min={165}
            max={255}
            step={1}
            value={inputVoltage}
            dir="ltr"
            onChange={(event) => setInputVoltage(Number(event.target.value))}
            aria-valuetext={`${format(inputVoltage)} ${locale === 'en' ? 'volts' : locale === 'ar' ? 'فولت' : 'ولت'}`}
          />
          <div className={styles.rangeLabels} dir="ltr" aria-hidden="true">
            <span>165</span>
            <span>{t.inputHint}</span>
            <span>255</span>
          </div>
        </div>
      </div>
    </section>
  )
}
