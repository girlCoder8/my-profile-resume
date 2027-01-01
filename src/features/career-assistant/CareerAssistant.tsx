import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useMantineTheme } from '@mantine/core'
import { IconMessageCircle, IconX, IconVolume, IconVolumeOff, IconRefresh, IconSend, IconEye, IconExternalLink } from '@tabler/icons-react'
import { answerCareerQuestion, greeting, suggestions, type CareerAnswer } from './knowledge'
import { registerVisit, trackInteraction } from '../visitor-analytics/client'
import styles from './CareerAssistant.module.css'

type Message = CareerAnswer & { role: 'assistant' | 'visitor' }
const initial: Message = { role: 'assistant', text: greeting }
export default function CareerAssistant() {
  const theme = useMantineTheme()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([initial])
  const [question, setQuestion] = useState('')
  const [voice, setVoice] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  const [total, setTotal] = useState<number | null>(null)
  const [loaded, setLoaded] = useState(false)
  const thread = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    let active = true
    registerVisit().then(n => { if (active) { setTotal(n); setLoaded(true) } })
    const voiceTimer = window.setTimeout(() => setVoiceSupported('speechSynthesis' in window), 0)
    // Only automatically open once per browser tab; never steal keyboard focus.
    const timer = window.setTimeout(() => {
      try {
        if (!sessionStorage.getItem('barb-assistant-greeted')) {
          sessionStorage.setItem('barb-assistant-greeted', '1')
          if (window.matchMedia('(min-width: 760px)').matches) setOpen(true)
        }
      } catch { /* Leave collapsed when storage is disabled. */ }
    }, 1800)
    return () => { active = false; window.clearTimeout(timer); window.clearTimeout(voiceTimer); window.speechSynthesis?.cancel() }
  }, [])
  useEffect(() => { if (open && thread.current) thread.current.scrollTop = thread.current.scrollHeight }, [messages, open])
  function close() {
    setOpen(false)
    window.speechSynthesis?.cancel()
    launcher.current?.focus()
  }
  function speak(text: string) {
    if (voice && voiceSupported) {
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text))
    }
  }
  function submit(value: string) {
    const text = value.trim().slice(0, 500)
    if (!text) return
    const answer = answerCareerQuestion(text)
    setMessages(prev => [...prev, { role: 'visitor', text }, { role: 'assistant', ...answer }])
    setQuestion('')
    speak(answer.text)
    void trackInteraction('chat')
  }
  function openChat() {
    setOpen(true)
    try { sessionStorage.setItem('barb-assistant-greeted', '1') } catch { /* optional */ }
    window.setTimeout(() => input.current?.focus(), 0)
  }
  function reset() {
    setMessages([initial]); setQuestion(''); window.speechSynthesis?.cancel(); input.current?.focus()
  }
  function handleSubmit(e: FormEvent) { e.preventDefault(); submit(question) }
  return (
    <div className={styles.root} data-theme={theme.colorScheme}>
      {open && <section className={styles.panel} role="region" aria-label="Barb AI career assistant"
        onKeyDown={e => { if (e.key === 'Escape') close() }}>
        <header className={styles.header}>
          <div className={styles.avatar} aria-hidden="true">BG</div>
          <div className={styles.heading}><strong>Barb AI</strong><span>Career assistant</span></div>
          <button className={styles.icon} title="Reset conversation" aria-label="Reset conversation" onClick={reset}><IconRefresh size={20}/></button>
          {voiceSupported && <button className={styles.icon} title={voice ? 'Mute responses' : 'Read responses aloud'} aria-label="Read responses aloud" aria-pressed={voice} onClick={() => { if (voice) window.speechSynthesis.cancel(); setVoice(!voice) }}>{voice ? <IconVolume size={20}/> : <IconVolumeOff size={20}/>}</button>}
          <button className={styles.icon} title="Close chat" aria-label="Close chat" onClick={close}><IconX size={20}/></button>
        </header>
        <p className={styles.notice}>Answers are based on Barb’s public portfolio. Chat text stays in your browser; anonymous usage counts may be recorded. <a href="/privacy" target="_blank" rel="noreferrer">Privacy</a></p>
        <div ref={thread} className={styles.thread} role="log" aria-live="polite" aria-relevant="additions">
          {messages.map((message, index) => <div key={index} className={message.role === 'assistant' ? styles.botMessage : styles.visitorMessage}>
            <span className={styles.sr}>{message.role === 'assistant' ? 'Barb AI: ' : 'You: '}</span>{message.text}
            {message.links && <div className={styles.links}>{message.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noreferrer" onClick={() => { void trackInteraction(link.href.includes('linkedin.com') ? 'linkedin' : 'github') }}>{link.label}<IconExternalLink size={14}/></a>)}</div>}
          </div>)}
          {messages.length === 1 && <div className={styles.suggestions}>{suggestions.map(s => <button key={s} onClick={() => submit(s)}>{s}</button>)}</div>}
        </div>
        <form className={styles.form} onSubmit={handleSubmit}>
          <input ref={input} aria-label="Ask about Barb" placeholder="Ask about Barb’s experience…" maxLength={500} value={question} onChange={e => setQuestion(e.target.value)}/>
          <button type="submit" aria-label="Send question" disabled={!question.trim()}><IconSend size={21}/></button>
        </form>
      </section>}
      <div className={styles.bottom}>
        <span className={styles.counter} title="Visits since tracking was enabled; one per tab session"><IconEye size={17}/>{!loaded ? 'Visits: …' : total === null ? 'Visits unavailable' : total.toLocaleString() + ' visits'}</span>
        <button className={styles.launcher} ref={launcher} onClick={() => open ? close() : openChat()} aria-label={open ? 'Close Barb AI' : 'Open Barb AI career assistant'} aria-expanded={open}>
          {open ? <IconX size={25}/> : <IconMessageCircle size={25}/>}<span>{open ? 'Close' : 'Ask Barb AI'}</span>
        </button>
      </div>
    </div>
  )
}
