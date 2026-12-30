import { useLayoutEffect, useRef, useState } from 'react'
import { useSmoothScroll } from '@/app/providers/smoothScrollContext'
import { CONTACT_LINKS } from '@/data/projects'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'
import { getRevealFromVars, getRevealToVars, MOTION } from '@/lib/motion'

const CONTACT_PURPOSES = [
  'Internship opportunity',
  'Freelance project',
  'Collaboration',
  'Project enquiry',
  'General enquiry',
  'Other',
] as const

type ContactPurpose = (typeof CONTACT_PURPOSES)[number]

interface FormValues {
  name: string
  email: string
  purpose: '' | ContactPurpose
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  purpose?: string
  message?: string
}

interface PreparedLinks {
  gmailUrl: string
  mailtoUrl: string
  popupBlocked: boolean
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DISPLAY_EMAIL = 'Sanchitmarwah03@gmail.com'

function buildDraftLinks(values: {
  name: string
  email: string
  purpose: ContactPurpose
  message: string
}): { gmailUrl: string; mailtoUrl: string } {
  const recipient = CONTACT_LINKS.email
  const subject = `${values.purpose} — ${values.name}`
  const body = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Purpose: ${values.purpose}`,
    '',
    'Message:',
    values.message,
  ].join('\n')

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  return { gmailUrl, mailtoUrl }
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  const trimmedName = values.name.trim()
  const trimmedEmail = values.email.trim()
  const trimmedMessage = values.message.trim()

  if (!trimmedName) {
    errors.name = 'Please enter your name.'
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!values.purpose) {
    errors.purpose = 'Please select the purpose of your message.'
  }

  if (!trimmedMessage) {
    errors.message = 'Please write a short message before continuing.'
  }

  return errors
}

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const emailInputRef = useRef<HTMLInputElement>(null)
  const purposeSelectRef = useRef<HTMLSelectElement>(null)
  const messageTextareaRef = useRef<HTMLTextAreaElement>(null)
  const { scrollTo } = useSmoothScroll()
  const isCompact = useMediaQuery('(max-width: 767px)')
  const reducedMotion = useReducedMotion()

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    purpose: '',
    message: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [prepared, setPrepared] = useState<PreparedLinks | null>(null)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)

  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope || reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-contact-item]',
        getRevealFromVars({ y: 20, isCompact }),
        getRevealToVars({
          trigger: scope,
          start: 'top 82%',
          duration: MOTION.durationBase,
          stagger: 0.08,
          isCompact,
        }),
      )
    }, scope)

    return () => ctx.revert()
  }, [isCompact, reducedMotion])

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    setPrepared(null)
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validateForm(values)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      setPrepared(null)
      if (validationErrors.name) nameInputRef.current?.focus()
      else if (validationErrors.email) emailInputRef.current?.focus()
      else if (validationErrors.purpose) purposeSelectRef.current?.focus()
      else if (validationErrors.message) messageTextareaRef.current?.focus()
      return
    }

    const { gmailUrl, mailtoUrl } = buildDraftLinks({
      name: values.name.trim(),
      email: values.email.trim(),
      purpose: values.purpose as ContactPurpose,
      message: values.message.trim(),
    })

    const openedWindow = window.open(gmailUrl, '_blank', 'noopener,noreferrer')
    setPrepared({
      gmailUrl,
      mailtoUrl,
      popupBlocked: openedWindow === null,
    })
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DISPLAY_EMAIL)
      setCopyFailed(false)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
      setCopyFailed(true)
      window.setTimeout(() => setCopyFailed(false), 2200)
    }
  }

  const hasErrors = Object.values(errors).some(Boolean)

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-20 flex min-h-[84svh] flex-col justify-between border-t border-starlight/10 px-[var(--gutter-inline)] pb-12 pt-20 sm:pt-24 md:pt-36"
    >
      <div className="mx-auto w-full max-w-[var(--content-max-width)]">
        {/* 1. Full-width Section Header */}
        <div
          data-contact-item
          className="border-b border-starlight/12 pb-8 md:pb-12"
        >
          <p className="tech-label text-starlight/75">06 / Contact</p>
          <h2
            id="contact-heading"
            className="mt-3 max-w-4xl font-display text-[clamp(2rem,5.4vw,4.5rem)] font-medium leading-[1.03] tracking-[-0.035em] text-frost-white md:mt-4"
          >
            Let&apos;s connect and build something.
          </h2>
          <p className="mt-5 max-w-2xl text-[0.9375rem] leading-[1.7] text-silver-grey sm:text-[1.0625rem]">
            Have an idea, an opportunity or something interesting to discuss?
            I&apos;d love to hear from you.
          </p>
        </div>

        {/* 2. Two-Column Layout: Contact Info Left / Direct Message Card Right */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-16">
          {/* LEFT COLUMN — Contact Information */}
          <div data-contact-item className="lg:col-span-5">
            <div>
              <p className="tech-label text-silver-grey">Direct Email</p>
              <a
                href={`mailto:${CONTACT_LINKS.email}`}
                className="mt-3 block break-all font-display text-[clamp(1.2rem,2.2vw,1.65rem)] font-medium tracking-[-0.02em] text-frost-white transition-opacity duration-150 hover:opacity-75"
              >
                {DISPLAY_EMAIL}
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-live="polite"
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-md border border-starlight/25 bg-void/45 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-frost-grey transition-all duration-200 hover:-translate-y-0.5 hover:border-frost-white hover:text-frost-white"
              >
                {copied ? 'Email Copied ✓' : copyFailed ? 'Copy Failed' : 'Copy Email'}
              </button>
            </div>

            <div className="my-10 h-px w-full bg-starlight/12" aria-hidden="true" />

            <div>
              <p className="tech-label mb-4 text-silver-grey">Elsewhere</p>
              <ul className="divide-y divide-starlight/10">
                <li>
                  <a
                    href={CONTACT_LINKS.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-center justify-between py-4 transition-colors duration-200 hover:text-frost-white"
                  >
                    <div>
                      <p className="font-display text-lg font-medium text-frost-white">
                        GitHub
                      </p>
                      <p className="font-mono text-[11px] text-silver-grey">
                        github.com/Sanchit0307
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-mono text-sm text-silver-grey transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-frost-white"
                    >
                      ↗
                    </span>
                  </a>
                </li>

                <li>
                  <a
                    href={CONTACT_LINKS.linkedin}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-center justify-between py-4 transition-colors duration-200 hover:text-frost-white"
                  >
                    <div>
                      <p className="font-display text-lg font-medium text-frost-white">
                        LinkedIn
                      </p>
                      <p className="font-mono text-[11px] text-silver-grey">
                        linkedin.com/in/sanchit-marwah
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-mono text-sm text-silver-grey transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-frost-white"
                    >
                      ↗
                    </span>
                  </a>
                </li>

                <li>
                  <a
                    href="/resume/Sanchit_Marwah_Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    type="application/pdf"
                    aria-label="Open Sanchit Marwah's Resume PDF in a new tab"
                    className="group flex items-center justify-between py-4 transition-colors duration-200 hover:text-frost-white"
                  >
                    <div>
                      <p className="font-display text-lg font-medium text-frost-white">
                        Resume
                      </p>
                      <p className="font-mono text-[11px] text-silver-grey">
                        Download PDF
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-mono text-sm text-silver-grey transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-frost-white"
                    >
                      ↓
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* RIGHT COLUMN — Direct Message Card */}
          <div data-contact-item className="lg:col-span-7">
            <div className="surface-glass rounded-xl border-starlight/18 bg-graphite/80 p-5 shadow-[0_28px_72px_rgba(0,0,0,0.5)] sm:p-9 md:p-10">
              <div className="border-b border-starlight/12 pb-6">
                <h3 className="font-display text-2xl font-medium tracking-[-0.025em] text-frost-white sm:text-[1.75rem]">
                  Send a Direct Message
                </h3>
                <p className="mt-2.5 text-[0.9375rem] leading-[1.65] text-silver-grey">
                  Fill out the details below. This will prepare a prefilled
                  message draft directly in Gmail addressed to Sanchit.
                </p>
              </div>

              <form
                noValidate
                onSubmit={handleSubmit}
                className="mt-7 space-y-5"
                aria-describedby={hasErrors ? 'contact-form-summary' : undefined}
              >
                {hasErrors && (
                  <p
                    id="contact-form-summary"
                    role="alert"
                    className="rounded-md border border-starlight/25 bg-void/65 px-4 py-3 text-sm text-frost-grey"
                  >
                    Please fill in all required fields with valid details before
                    preparing your message.
                  </p>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-frost-grey"
                    >
                      Your Name{' '}
                      <span aria-hidden="true" className="text-starlight/70">
                        *
                      </span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="rahul"
                      value={values.name}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? 'contact-name-error' : undefined
                      }
                      onChange={(event) => updateField('name', event.target.value)}
                      className={`w-full rounded-md border bg-void/60 px-4 py-3 text-base text-frost-white placeholder:text-silver-grey/55 transition-colors duration-200 hover:border-starlight/35 focus:border-frost-white focus:outline-none sm:text-[0.9375rem] ${
                        errors.name ? 'border-frost-grey/75' : 'border-starlight/18'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 font-mono text-[11px] text-starlight"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-frost-grey"
                    >
                      Email Address{' '}
                      <span aria-hidden="true" className="text-starlight/70">
                        *
                      </span>
                    </label>
                    <input
                      ref={emailInputRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="rahul@example.com"
                      value={values.email}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? 'contact-email-error' : undefined
                      }
                      onChange={(event) => updateField('email', event.target.value)}
                      className={`w-full rounded-md border bg-void/60 px-4 py-3 text-base text-frost-white placeholder:text-silver-grey/55 transition-colors duration-200 hover:border-starlight/35 focus:border-frost-white focus:outline-none sm:text-[0.9375rem] ${
                        errors.email ? 'border-frost-grey/75' : 'border-starlight/18'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="mt-1.5 font-mono text-[11px] text-starlight"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-purpose"
                    className="mb-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-frost-grey"
                  >
                    Purpose of Contact{' '}
                    <span aria-hidden="true" className="text-starlight/70">
                      *
                    </span>
                  </label>
                  <div className="relative">
                    <select
                      ref={purposeSelectRef}
                      id="contact-purpose"
                      name="purpose"
                      required
                      value={values.purpose}
                      aria-invalid={Boolean(errors.purpose)}
                      aria-describedby={
                        errors.purpose ? 'contact-purpose-error' : undefined
                      }
                      onChange={(event) =>
                        updateField(
                          'purpose',
                          event.target.value as FormValues['purpose'],
                        )
                      }
                      className={`w-full appearance-none rounded-md border bg-void/60 px-4 py-3 pr-10 text-base transition-colors duration-200 hover:border-starlight/35 focus:border-frost-white focus:outline-none sm:text-[0.9375rem] ${
                        values.purpose ? 'text-frost-white' : 'text-silver-grey/70'
                      } ${
                        errors.purpose ? 'border-frost-grey/75' : 'border-starlight/18'
                      }`}
                    >
                      <option value="" className="bg-graphite text-silver-grey">
                        Select a purpose
                      </option>
                      {CONTACT_PURPOSES.map((option) => (
                        <option
                          key={option}
                          value={option}
                          className="bg-graphite text-frost-white"
                        >
                          {option}
                        </option>
                      ))}
                    </select>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-silver-grey"
                    >
                      ▾
                    </span>
                  </div>
                  {errors.purpose && (
                    <p
                      id="contact-purpose-error"
                      role="alert"
                      className="mt-1.5 font-mono text-[11px] text-starlight"
                    >
                      {errors.purpose}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-frost-grey"
                  >
                    Message{' '}
                    <span aria-hidden="true" className="text-starlight/70">
                      *
                    </span>
                  </label>
                  <textarea
                    ref={messageTextareaRef}
                    id="contact-message"
                    name="message"
                    required
                    rows={5}
                    placeholder="Share a brief overview of your idea, opportunity, or timeline..."
                    value={values.message}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? 'contact-message-error' : undefined
                    }
                    onChange={(event) => updateField('message', event.target.value)}
                    className={`w-full resize-y rounded-md border bg-void/60 px-4 py-3.5 text-base leading-[1.65] text-frost-white placeholder:text-silver-grey/55 transition-colors duration-200 hover:border-starlight/35 focus:border-frost-white focus:outline-none sm:text-[0.9375rem] ${
                      errors.message ? 'border-frost-grey/75' : 'border-starlight/18'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 font-mono text-[11px] text-starlight"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:gap-5">
                  <button
                    type="submit"
                    className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-md border border-frost-white bg-frost-white px-7 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-void transition-all duration-200 hover:-translate-y-0.5 hover:bg-starlight sm:w-auto"
                  >
                    Send Message
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </button>

                  <span className="font-mono text-[11px] text-silver-grey">
                    Opens Gmail Compose
                  </span>
                </div>
              </form>

              {prepared && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-6 rounded-md border border-starlight/25 bg-void/65 p-5"
                >
                  <p className="text-sm leading-[1.65] text-frost-white">
                    {prepared.popupBlocked
                      ? 'Your draft is ready, but your browser blocked the new tab. Use one of the links below to open it and send your email.'
                      : 'Your draft is ready in Gmail Compose. Review the prefilled message and click Send in Gmail to deliver it.'}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={prepared.gmailUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="border border-frost-white/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-frost-white transition-colors hover:border-frost-white hover:bg-frost-white/10"
                    >
                      Open in Gmail ↗
                    </a>
                    <a
                      href={prepared.mailtoUrl}
                      className="border border-silver-grey/30 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-silver-grey transition-colors hover:border-frost-white hover:text-frost-white"
                    >
                      Use Default Mail App (mailto)
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <footer className="mx-auto mt-16 flex w-full max-w-[var(--content-max-width)] flex-col gap-3 border-t border-starlight/10 pt-8 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
        <p className="tech-label">Sanchit Marwah</p>
        <button
          type="button"
          onClick={() => scrollTo('#home')}
          className="inline-flex min-h-[44px] items-center self-start font-mono text-[11px] uppercase tracking-[0.14em] text-silver-grey transition-colors hover:text-frost-white sm:min-h-0 sm:self-auto"
        >
          Back to top ↑
        </button>
      </footer>
    </section>
  )
}
