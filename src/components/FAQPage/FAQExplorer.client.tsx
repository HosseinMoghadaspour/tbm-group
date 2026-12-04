'use client'

import { useMemo, useState } from 'react'
import { BatteryCharging, Gauge, Search } from 'lucide-react'
import type { FaqGroup } from '@/data/faq-content'
import type { Locale } from '@/i18n/routing'
import styles from './faq.module.css'

export function FAQExplorer({ groups, locale }: { groups: FaqGroup[]; locale: Locale }) {
  const [query, setQuery] = useState('')
  const [activeGroup, setActiveGroup] = useState('all')

  const filteredGroups = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return groups
      .filter((group) => activeGroup === 'all' || group.title === activeGroup)
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          if (!normalizedQuery) return true
          return (
            item.question.toLocaleLowerCase().includes(normalizedQuery) ||
            item.answer.toLocaleLowerCase().includes(normalizedQuery)
          )
        }),
      }))
      .filter((group) => group.items.length > 0)
  }, [activeGroup, groups, query])

  const resultCount = filteredGroups.reduce((sum, group) => sum + group.items.length, 0)
  const searchPlaceholder =
    locale === 'en' ? 'Search questions and answers...' : locale === 'ar' ? 'ابحث في الأسئلة والأجوبة...' : 'جستجو در پرسش‌ها و پاسخ‌ها...'
  const allLabel = locale === 'en' ? 'All questions' : locale === 'ar' ? 'كل الأسئلة' : 'همه پرسش‌ها'
  const resultLabel =
    locale === 'en' ? 'results found' : locale === 'ar' ? 'نتيجة' : 'پرسش در نتایج'
  const groupFilterLabel =
    locale === 'en' ? 'Filter questions by category' : locale === 'ar' ? 'تصفية الأسئلة حسب الفئة' : 'دسته‌بندی پرسش‌ها'
  const clearSearchLabel =
    locale === 'en' ? 'Clear search' : locale === 'ar' ? 'مسح البحث' : 'پاک کردن جستجو'
  const questionCountLabel =
    locale === 'en' ? 'questions' : locale === 'ar' ? 'أسئلة' : 'پرسش'
  const numberFormat = new Intl.NumberFormat(
    locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar' : 'en-US',
    { minimumIntegerDigits: 2 },
  )

  return (
    <div className={styles.content}>
      <div className={styles.explorer}>
        <label className={styles.searchBox}>
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label={clearSearchLabel}>
              ×
            </button>
          )}
        </label>
        <div className={styles.filterRow} aria-label={groupFilterLabel}>
          <button
            type="button"
            className={activeGroup === 'all' ? styles.filterActive : styles.filter}
            aria-pressed={activeGroup === 'all'}
            onClick={() => setActiveGroup('all')}
          >
            {allLabel}
          </button>
          {groups.map((group) => (
            <button
              type="button"
              key={group.title}
              className={activeGroup === group.title ? styles.filterActive : styles.filter}
              aria-pressed={activeGroup === group.title}
              onClick={() => setActiveGroup(group.title)}
            >
              {group.title}
            </button>
          ))}
        </div>
        <p className={styles.resultCount} aria-live="polite">
          {resultCount.toLocaleString(locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar' : 'en-US')} {resultLabel}
        </p>
      </div>

      {filteredGroups.length > 0 ? (
        <div className={styles.groups} data-motion="stagger">
          {filteredGroups.map((group) => {
            const originalIndex = groups.findIndex((item) => item.title === group.title)
            const Icon = group.title.toLowerCase().includes('ups') ? BatteryCharging : Gauge
            return (
              <section className={styles.group} key={group.title}>
                <div className={styles.groupHeading}>
                  <span className={styles.groupIcon}><Icon size={21} /></span>
                  <div>
                    <h2>{group.title}</h2>
                    <small>{group.items.length.toLocaleString(locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar' : 'en-US')} {questionCountLabel}</small>
                  </div>
                  <span className={styles.groupNumber}>
                    {numberFormat.format(originalIndex + 1)}
                  </span>
                </div>
                <div className={styles.faqList}>
                  {group.items.map((item) => (
                    <details className={styles.faqItem} key={item.question}>
                      <summary>{item.question}</summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <Search size={27} />
          <h2>{locale === 'en' ? 'No matching questions' : locale === 'ar' ? 'لم يتم العثور على أسئلة' : 'پرسشی با این عبارت پیدا نشد'}</h2>
          <p>{locale === 'en' ? 'Try another keyword or select another category.' : locale === 'ar' ? 'جرّب كلمة أخرى أو اختر فئة مختلفة.' : 'عبارت دیگری را جستجو کنید یا دسته‌بندی دیگری را انتخاب نمایید.'}</p>
          <button type="button" onClick={() => { setQuery(''); setActiveGroup('all') }}>
            {locale === 'en' ? 'Clear filters' : locale === 'ar' ? 'مسح التصفية' : 'پاک کردن فیلترها'}
          </button>
        </div>
      )}
    </div>
  )
}
