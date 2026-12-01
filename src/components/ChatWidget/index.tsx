'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowUpRight,
  Bot,
  ChevronDown,
  Headphones,
  MessageCircle,
  Minus,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'

import type { Locale } from '@/i18n/routing'
import styles from './ChatWidget.module.css'

type Message = { role: 'user' | 'assistant'; content: string }
type Suggestion = { label: string; prompt: string }
type ChatCopy = {
  bubbleLabel: string
  title: string
  eyebrow: string
  online: string
  greetingTitle: string
  greeting: string
  placeholder: string
  send: string
  sending: string
  close: string
  minimize: string
  error: string
  privacy: string
  suggestionsTitle: string
  suggestions: Suggestion[]
}

const copy: Record<Locale, ChatCopy> = {
  fa: {
    bubbleLabel: 'گفتگو با دستیار هوشمند TBM',
    title: 'دستیار هوشمند TBM',
    eyebrow: 'پشتیبان تخصصی محصولات و خدمات',
    online: 'آماده پاسخ‌گویی',
    greetingTitle: 'سلام، به TBM خوش آمدید',
    greeting: 'برای انتخاب تجهیزات، شناخت تفاوت محصولات، آماده‌کردن استعلام و خدمات پس از فروش راهنمایی‌تان می‌کنم.',
    placeholder: 'سوالتان را درباره تجهیزات برق بنویسید...',
    send: 'ارسال پیام',
    sending: 'در حال پاسخ‌گویی',
    close: 'بستن دستیار',
    minimize: 'کوچک کردن پنجره',
    error: 'ارتباط برقرار نشد. لطفاً دوباره تلاش کنید یا با کارشناسان TBM تماس بگیرید.',
    privacy: 'پاسخ‌ها راهنمای اولیه هستند؛ مشخصات فنی و قیمت نهایی را با کارشناس TBM تأیید کنید.',
    suggestionsTitle: 'از کجا شروع کنیم؟',
    suggestions: [
      { label: 'انتخاب استابلایزر', prompt: 'برای انتخاب استابلایزر مناسب، چه اطلاعاتی از من نیاز دارید؟' },
      { label: 'UPS یا استابلایزر؟', prompt: 'تفاوت UPS و استابلایزر چیست و برای تجهیزات من کدام مناسب‌تر است؟' },
      { label: 'استعلام قیمت', prompt: 'برای استعلام قیمت و موجودی محصولات TBM چه اطلاعاتی ارسال کنم؟' },
      { label: 'خدمات پس از فروش', prompt: 'برای دریافت خدمات پس از فروش یا تعمیرات چطور اقدام کنم؟' },
    ],
  },
  en: {
    bubbleLabel: 'Chat with the TBM AI assistant',
    title: 'TBM AI Assistant',
    eyebrow: 'Product and technical support',
    online: 'Ready to help',
    greetingTitle: 'Welcome to TBM Group',
    greeting: 'I can help compare equipment, understand product options, prepare a quotation request and find support.',
    placeholder: 'Ask about power equipment...',
    send: 'Send message',
    sending: 'Preparing an answer',
    close: 'Close assistant',
    minimize: 'Minimize assistant',
    error: 'Connection failed. Please try again or contact the TBM team.',
    privacy: 'Use this as initial guidance. Confirm technical specifications and current prices with TBM specialists.',
    suggestionsTitle: 'What can I help with?',
    suggestions: [
      { label: 'Choose a stabilizer', prompt: 'What information do you need to recommend a voltage stabilizer?' },
      { label: 'UPS or stabilizer?', prompt: 'What is the difference between a UPS and a voltage stabilizer?' },
      { label: 'Request a quote', prompt: 'What information should I send to request current pricing and availability?' },
      { label: 'After-sales support', prompt: 'How can I request after-sales service or a repair?' },
    ],
  },
  ar: {
    bubbleLabel: 'الدردشة مع مساعد TBM الذكي',
    title: 'مساعد TBM الذكي',
    eyebrow: 'دعم المنتجات والاستشارات الفنية',
    online: 'جاهز للمساعدة',
    greetingTitle: 'مرحباً بك في مجموعة TBM',
    greeting: 'يمكنني مساعدتك في مقارنة المعدات وفهم المنتجات وتجهيز طلب عرض سعر والوصول إلى خدمات الدعم.',
    placeholder: 'اكتب سؤالك حول معدات الطاقة...',
    send: 'إرسال الرسالة',
    sending: 'جارٍ إعداد الإجابة',
    close: 'إغلاق المساعد',
    minimize: 'تصغير المساعد',
    error: 'تعذر الاتصال. حاول مرة أخرى أو تواصل مع فريق TBM.',
    privacy: 'هذه إرشادات أولية؛ يرجى تأكيد المواصفات الفنية والأسعار الحالية مع متخصصي TBM.',
    suggestionsTitle: 'كيف يمكنني مساعدتك؟',
    suggestions: [
      { label: 'اختيار مثبت الجهد', prompt: 'ما المعلومات اللازمة لاختيار مثبت الجهد المناسب؟' },
      { label: 'UPS أم مثبت الجهد؟', prompt: 'ما الفرق بين نظام UPS ومثبت الجهد؟' },
      { label: 'طلب عرض سعر', prompt: 'ما المعلومات المطلوبة للاستعلام عن السعر والتوفر الحالي؟' },
      { label: 'خدمات ما بعد البيع', prompt: 'كيف أطلب خدمة ما بعد البيع أو الإصلاح؟' },
    ],
  },
}

export function ChatWidget({ locale }: { locale: Locale }) {
  const t = copy[locale] ?? copy.fa
  const isRtl = locale !== 'en'
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const sessionIdRef = useRef('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      const key = 'tbm-chat-session'
      const existing = sessionStorage.getItem(key)
      const generated =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : String(Date.now()) + Math.random().toString(36).slice(2)
      sessionIdRef.current = existing || generated
      sessionStorage.setItem(key, sessionIdRef.current)
    } catch {
      sessionIdRef.current = 'tbm-' + Date.now().toString(36)
    }

    const openAssistant = () => setOpen(true)
    window.addEventListener('tbm:open-chat', openAssistant)
    return () => window.removeEventListener('tbm:open-chat', openAssistant)
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open])

  useEffect(() => {
    if (!open) return
    const timeoutId = window.setTimeout(() => inputRef.current?.focus(), 220)
    return () => window.clearTimeout(timeoutId)
  }, [open])

  const sendMessage = async (suggestion?: string) => {
    const trimmed = (suggestion ?? input).trim()
    if (!trimmed || isStreaming) return

    const nextMessages: Message[] = [...messages, { role: 'user', content: trimmed }]
    setMessages([...nextMessages, { role: 'assistant', content: '' }])
    setInput('')
    setIsStreaming(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sessionIdRef.current, locale, messages: nextMessages }),
      })

      if (!response.ok || !response.body) throw new Error('Chat request failed')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let assistantText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        assistantText += decoder.decode(value, { stream: true })
        setMessages([...nextMessages, { role: 'assistant', content: assistantText }])
      }

      assistantText += decoder.decode()
      setMessages([...nextMessages, { role: 'assistant', content: assistantText }])
      reader.releaseLock()
    } catch {
      setMessages([...nextMessages, { role: 'assistant', content: t.error }])
    } finally {
      setIsStreaming(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendMessage()
  }

  return (
    <div className={styles.widget} dir={isRtl ? 'rtl' : 'ltr'}>
      {open && (
        <section className={styles.panel} aria-label={t.title}>
          <header className={styles.panelHeader}>
            <div className={styles.headerBrand}>
              <div className={styles.avatar}>
                <span className={styles.avatarOrbit} />
                <Bot size={23} strokeWidth={1.7} />
                <span className={styles.avatarSpark}><Sparkles size={10} /></span>
              </div>
              <div className={styles.headerCopy}>
                <div className={styles.headerEyebrow}>{t.eyebrow}</div>
                <h2>{t.title}</h2>
                <span className={styles.online}><i />{t.online}</span>
              </div>
              <Image src="/tbm-group-logo.png" alt="TBM Group" width={78} height={29} className={styles.headerLogo} />
            </div>
            <div className={styles.headerActions}>
              <button type="button" aria-label={t.minimize} onClick={() => setOpen(false)}><Minus size={17} /></button>
              <button type="button" aria-label={t.close} onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
            <div className={styles.headerGlow} />
          </header>

          <div className={styles.conversation} ref={scrollRef} aria-live="polite">
            {messages.length === 0 && (
              <div className={styles.welcome}>
                <div className={styles.welcomeBrand}>
                  <span className={styles.welcomeBadge}><Sparkles size={12} /> AI SUPPORT</span>
                  <span className={styles.welcomeLine} />
                </div>
                <h3>{t.greetingTitle}</h3>
                <p>{t.greeting}</p>
                <div className={styles.suggestionTitle}>{t.suggestionsTitle}</div>
                <div className={styles.suggestions}>
                  {t.suggestions.map((suggestion, index) => (
                    <button
                      type="button"
                      key={suggestion.label}
                      disabled={isStreaming}
                      onClick={() => void sendMessage(suggestion.prompt)}
                    >
                      <span className={styles.suggestionIcon}>
                        {index === 0 ? <Zap size={15} /> : index === 1 ? <ShieldCheck size={15} /> : index === 2 ? <MessageCircle size={15} /> : <Headphones size={15} />}
                      </span>
                      {suggestion.label}
                      <ArrowUpRight size={13} className={styles.suggestionArrow} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div className={message.role === 'user' ? styles.userRow : styles.assistantRow} key={index}>
                {message.role === 'assistant' && <span className={styles.messageAvatar}><Bot size={15} /></span>}
                <div className={message.role === 'user' ? styles.userMessage : styles.assistantMessage}>
                  {message.content || (isStreaming && index === messages.length - 1 ? (
                    <span className={styles.typing} aria-label={t.sending}><i /><i /><i /></span>
                  ) : '')}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.panelFooter}>
            <form className={styles.composer} onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={t.placeholder}
                disabled={isStreaming}
                maxLength={1500}
                aria-label={t.placeholder}
              />
              <button type="submit" disabled={isStreaming || !input.trim()} aria-label={t.send}>
                {isStreaming ? <span className={styles.sendSpinner} /> : <Send size={17} />}
              </button>
            </form>
            <div className={styles.disclaimer}><ShieldCheck size={12} /><span>{t.privacy}</span></div>
          </div>
        </section>
      )}

      <button
        type="button"
        className={open ? styles.launcherOpen : styles.launcher}
        aria-label={open ? t.close : t.bubbleLabel}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <span className={styles.launcherClose}><ChevronDown size={21} /></span>
        ) : (
          <>
            <span className={styles.launcherAvatar}>
              <span className={styles.launcherHalo} />
              <Bot size={24} strokeWidth={1.7} />
              <i />
            </span>
            <span className={styles.launcherText}>
              <strong>{t.title}</strong>
              <small>{t.eyebrow}</small>
            </span>
            <span className={styles.launcherArrow}><MessageCircle size={17} /></span>
          </>
        )}
      </button>
    </div>
  )
}
