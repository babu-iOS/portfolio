import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, Check, Copy, Download, Mail, MapPin, Phone, Send } from 'lucide-react'
import { Github, Linkedin } from './BrandIcons'
import { contact, profile } from '../data/profile'
import Reveal from './Reveal'

type Fields = { name: string; email: string; subject: string; message: string }
const empty: Fields = { name: '', email: '', subject: '', message: '' }

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {}
  if (f.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Please enter a valid email address.'
  if (f.subject.trim().length < 3) e.subject = 'Please add a short subject.'
  if (f.message.trim().length < 10) e.message = 'Your message should be at least 10 characters.'
  return e
}

export default function Contact() {
  const [fields, setFields] = useState<Fields>(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({})
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(fields)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(`cf-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    const body = `${fields.message.trim()}\n\n— ${fields.name.trim()}\n${fields.email.trim()}`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(fields.subject.trim())}&body=${encodeURIComponent(body)}`
    setSent(true)
    setFields(empty)
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const socials = [
    profile.social.linkedin && { href: profile.social.linkedin, label: 'LinkedIn', icon: Linkedin },
    profile.social.github && { href: profile.social.github, label: 'GitHub', icon: Github },
  ].filter(Boolean) as { href: string; label: string; icon: typeof Github }[]

  const row = (k: Exclude<keyof Fields, 'message'>, label: string, placeholder: string, type = 'text', auto?: string) => (
    <div className="border-b hairline">
      <label htmlFor={`cf-${k}`} className="flex items-center gap-3 px-5 py-3.5 transition-colors focus-within:bg-swift-500/[0.05] sm:px-6">
        <span className="w-16 shrink-0 text-[14px] text-muted">{label}</span>
        <input
          id={`cf-${k}`}
          type={type}
          autoComplete={auto}
          value={fields[k]}
          onChange={set(k)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-muted/50"
          aria-invalid={!!errors[k]}
          aria-describedby={errors[k] ? `cf-${k}-err` : undefined}
        />
      </label>
      {errors[k] && (
        <p id={`cf-${k}-err`} className="-mt-1 px-5 pb-2.5 pl-[100px] text-xs text-red-500 sm:pl-[108px]">
          {errors[k]}
        </p>
      )}
    </div>
  )

  const quick = contact.quickSubjects

  return (
    <section id="contact" className="relative overflow-hidden py-10 sm:py-14 lg:py-16">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/2 top-1/3 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-swift-500/[0.07] blur-[120px]" />
      </div>
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <p className="eyebrow">{contact.eyebrow}</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-3 text-5xl font-semibold tracking-tightest sm:text-6xl md:text-7xl">
              <span className="text-chrome">{contact.title[0]}</span>
              <span className="text-gradient">{contact.title[1]}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 text-lg leading-relaxed text-muted">{contact.intro}</p>
          </Reveal>
        </div>

        <div className="mt-8 sm:mt-10 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="space-y-4">
            <div className="surface flex items-center gap-4 rounded-3xl p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-swift-500/10 text-swift-500"><Mail size={20} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">Email</p>
                <a href={`mailto:${profile.email}`} className="block truncate font-medium hover:text-swift-500">{profile.email}</a>
              </div>
              <button onClick={copyEmail} className="grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-fg/[0.07] hover:text-fg" aria-label="Copy email address">
                {copied ? <Check size={17} className="text-emerald-500" /> : <Copy size={17} />}
              </button>
            </div>
            <a href={profile.phoneHref} className="surface flex items-center gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500"><Phone size={20} /></span>
              <div>
                <p className="text-xs text-muted">Phone</p>
                <p className="font-medium">{profile.phone}</p>
              </div>
            </a>
            <div className="surface flex items-center gap-4 rounded-3xl p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky-500/10 text-sky-500"><MapPin size={20} /></span>
              <div>
                <p className="text-xs text-muted">Location</p>
                <p className="font-medium">{profile.location}</p>
              </div>
            </div>
            <a href={profile.resume} download className="surface flex items-center gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-indigo-500/10 text-indigo-500"><Download size={20} /></span>
              <div>
                <p className="text-xs text-muted">Résumé</p>
                <p className="font-medium">Download PDF</p>
              </div>
            </a>
            {socials.length > 0 && (
              <div className="flex gap-3 pt-1">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="btn-secondary" aria-label={s.label}>
                    <s.icon size={16} /> {s.label}
                  </a>
                ))}
              </div>
            )}
          </Reveal>

          <Reveal delay={0.08}>
            <form onSubmit={onSubmit} noValidate className="liquid relative overflow-hidden rounded-[28px]" aria-label="Contact form">
              {/* compose header */}
              <div className="flex items-center justify-between border-b hairline px-5 py-3.5 sm:px-6">
                <div>
                  <p className="text-[17px] font-semibold tracking-tight">{contact.formTitle}</p>
                  <p className="text-[11.5px] text-muted">{contact.formSubtitle}</p>
                </div>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.9 }}
                  className="grid h-10 w-10 place-items-center rounded-full bg-swift-500 text-white shadow-[0_8px_20px_-8px_rgb(var(--accent)/0.7)] transition hover:brightness-110"
                  aria-label="Send message"
                >
                  <ArrowUp size={19} strokeWidth={2.5} />
                </motion.button>
              </div>

              <div className="flex items-center gap-3 border-b hairline px-5 py-3.5 sm:px-6">
                <span className="w-16 shrink-0 text-[14px] text-muted">To</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-swift-500/10 py-1 pl-1 pr-3 text-[13.5px] font-medium text-swift-500">
                  <img src="avatar.jpg" alt="" className="h-6 w-6 rounded-full object-cover" />
                  {profile.name}
                </span>
              </div>
              {row('name', 'From', 'Your name', 'text', 'name')}
              {row('email', 'Email', 'you@company.com', 'email', 'email')}
              {row('subject', 'Subject', 'What is it about?')}

              <div className="flex flex-wrap gap-2 border-b hairline px-5 py-3 sm:px-6" aria-label="Quick subjects">
                {quick.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => set('subject')({ target: { value: q } })}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${fields.subject === q ? 'border-swift-500 bg-swift-500/10 text-swift-500' : 'hairline text-muted hover:text-fg'}`}
                  >
                    {q}
                  </button>
                ))}
              </div>

              <label htmlFor="cf-message" className="sr-only">
                Message
              </label>
              <textarea
                id="cf-message"
                rows={7}
                value={fields.message}
                onChange={set('message')}
                placeholder={contact.messagePlaceholder}
                className="block w-full resize-none bg-transparent px-5 py-4 text-[15px] leading-relaxed text-fg outline-none placeholder:text-muted/50 sm:px-6"
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'cf-message-err' : undefined}
              />
              {errors.message && (
                <p id="cf-message-err" className="px-5 pb-2 text-xs text-red-500 sm:px-6">
                  {errors.message}
                </p>
              )}

              <div className="flex flex-col gap-3 border-t hairline px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-xs text-muted">{contact.note}</p>
                <button type="submit" className="btn-primary group w-full !py-2.5 sm:w-auto">
                  Send <Send size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              </div>

              <AnimatePresence>
                {sent && (
                  <motion.div role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mx-5 mb-5 flex items-center gap-2 rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400 sm:mx-6">
                    <Check size={16} /> {contact.sent}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
