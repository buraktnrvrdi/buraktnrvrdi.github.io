import { useEffect, useRef, useState } from 'react'
import { EMAIL } from '../data.js'
import { language, msg } from './language.js'

const endpoint = import.meta.env.VITE_CHAT_API
const storageKey = 'burak-chat'
const suggestions = {
  tr: ['Burak hangi projelerde yapay zekâ kullandı?', 'Otomasyon tarafında neler yaptı?', 'Freelance iş alıyor mu?'],
  en: ['Which projects use AI?', 'What automation work has Burak done?', 'Is Burak available for freelance work?'],
}
const DAILY_LIMIT = 10 // questions per browser per day; the API also limits per IP
const usageKey = 'burak-chat-usage'
const errors = {
  rate_limited: 'Çok fazla mesaj gönderildi. Birkaç dakika sonra tekrar dene.',
  daily_limit: 'Bugünlük soru hakkın doldu. Burak’a doğrudan e-postayla ulaşabilirsin:',
  not_configured: 'Asistan şu an kullanılamıyor.',
}

const today = () => new Date().toISOString().slice(0, 10)
function loadUsage() {
  try {
    const usage = JSON.parse(localStorage.getItem(usageKey))
    return usage?.day === today() ? usage.count : 0
  } catch { return 0 }
}
function saveUsage(count) {
  try { localStorage.setItem(usageKey, JSON.stringify({ day: today(), count })) } catch {}
}

function loadHistory() {
  try { return JSON.parse(sessionStorage.getItem(storageKey)) || [] } catch { return [] }
}

// Turn plain URLs and the email address into links without using innerHTML.
function Linkified({ text }) {
  const parts = text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g)
  return parts.map((part, index) => {
    if (index % 2 === 0) return part
    const clean = part.replace(/[.,;:]+$/, '')
    const trail = part.slice(clean.length)
    const href = clean.includes('@') && !clean.startsWith('http') ? `mailto:${clean}` : clean
    return <span key={index}><a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{clean}</a>{trail}</span>
  })
}

export default function Chat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(loadHistory)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [used, setUsed] = useState(loadUsage)
  const remaining = Math.max(0, DAILY_LIMIT - used)
  const input = useRef(null)
  const log = useRef(null)
  const toggle = useRef(null)

  useEffect(() => {
    try { sessionStorage.setItem(storageKey, JSON.stringify(messages.slice(-20))) } catch {}
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  useEffect(() => {
    if (!open) return
    input.current?.focus()
    const close = event => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  if (!endpoint) return null

  async function send(text) {
    const question = text.trim().slice(0, 500)
    if (!question || busy) return
    if (remaining <= 0) {
      setError(msg(errors.daily_limit) + ` ${EMAIL}`)
      return
    }
    const next = [...messages, { role: 'user', content: question }]
    setMessages(next)
    setDraft('')
    setError('')
    setBusy(true)
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-16) }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.reply) throw new Error(data.error || 'failed')
      const reply = data.reply.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#+\s*/gm, '')
      setMessages([...next, { role: 'assistant', content: reply }])
      setUsed(count => { saveUsage(count + 1); return count + 1 })
    } catch (failure) {
      const known = failure.message === 'rate_limited' || failure.message === 'not_configured'
      setError(msg(known ? errors[failure.message] : 'Şu an cevap veremiyorum. Burak’a e-postayla ulaşabilirsin:') + (known ? '' : ` ${EMAIL}`))
    } finally {
      setBusy(false)
      input.current?.focus()
    }
  }

  return <div className={`chat ${open ? 'chat-open' : ''}`}>
    {open && <section className="chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title">
      <header className="chat-head">
        <span className="brand-symbol" aria-hidden="true" />
        <div>
          <p id="chat-title">{msg('Yapay zekâ asistanı')}</p>
          <p className="chat-sub">{msg('Burak’ın projeleri, deneyimi ve becerileri hakkında soruları yanıtlar')}</p>
        </div>
        <button type="button" className="chat-close" aria-label={msg('Sohbeti kapat')} onClick={() => { setOpen(false); toggle.current?.focus() }}>×</button>
      </header>
      <div className="chat-log" ref={log} role="log" aria-live="polite">
        <p className="chat-msg assistant">{msg('Merhaba! Burak’ın projeleri, deneyimi ya da çalışma tarzı hakkında ne merak ediyorsun?')}</p>
        {messages.map((message, index) => <p key={index} className={`chat-msg ${message.role}`}>
          {message.role === 'assistant' ? <Linkified text={message.content} /> : message.content}
        </p>)}
        {busy && <p className="chat-msg assistant chat-typing" aria-label={msg('Yazıyor')}><i /><i /><i /></p>}
        {error && <p className="chat-error" role="alert"><Linkified text={error} /></p>}
        {!messages.length && <ul className="chat-suggestions">
          {suggestions[language === 'en' ? 'en' : 'tr'].map(text => <li key={text}><button type="button" onClick={() => send(text)}>{text}</button></li>)}
        </ul>}
      </div>
      <form className="chat-form" onSubmit={event => { event.preventDefault(); send(draft) }}>
        <label className="sr-only" htmlFor="chat-input">{msg('Sorunu yaz')}</label>
        <input id="chat-input" ref={input} value={draft} maxLength={500} autoComplete="off" placeholder={msg(remaining ? 'Sorunu yaz…' : 'Bugünlük soru hakkın doldu')} disabled={!remaining} onChange={event => setDraft(event.target.value)} />
        <button type="submit" disabled={busy || !draft.trim() || !remaining} aria-label={msg('Gönder')}>↑</button>
      </form>
      <p className="chat-note">{msg('Yanıtlar yapay zekâ tarafından portfolyodaki bilgilerle üretilir; hata içerebilir.')} {msg('Kalan soru hakkı')}: {remaining}/{DAILY_LIMIT}</p>
    </section>}
    <button ref={toggle} type="button" className="chat-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span className="chat-badge" aria-hidden="true"><span className="brand-symbol" /></span>
      <span className="chat-label">
        <span className="chat-kicker">{msg('Yapay zekâ asistanı')}<i className="chat-live" /></span>
        <span className="chat-action">{open ? msg('Sohbeti kapat') : msg('Burak hakkında sor')}</span>
      </span>
    </button>
  </div>
}
