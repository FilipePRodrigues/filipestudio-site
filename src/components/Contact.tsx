import { apiOrigin, maskPhone, saveLead, track } from '../lib/leads.ts'
import { useRef, useState, type FormEvent } from 'react'
import { BRAND, mailtoLink, whatsappLink } from '../data/content.ts'
import type { ContactFormData, ProjectType } from '../types/index.ts'
import { ArrowRight, MailIcon, WhatsAppIcon } from './icons.tsx'

const PROJECT_TYPES: { value: ProjectType; label: string }[] = [
  { value: '', label: 'Selecione uma opção' },
  { value: 'site-institucional', label: 'Site institucional' },
  { value: 'landing-page', label: 'Landing page' },
  { value: 'redesign', label: 'Redesign / otimização' },
  { value: 'manutencao', label: 'Manutenção / suporte' },
  { value: 'outro', label: 'Outro' },
]

const EMPTY_FORM: ContactFormData = {
  name: '',
  company: '',
  budget: '',
  email: '',
  whatsapp: '',
  projectType: '',
  message: '',
}

function projectTypeLabel(value: string): string {
  return PROJECT_TYPES.find((option) => option.value === value)?.label ?? value
}

function buildLeadMessage(form: ContactFormData): string {
  return [
    'Olá! Gostaria de solicitar um orçamento pelo site.',
    '',
    `Nome: ${form.name}`,
    `E-mail: ${form.email || 'Não informado'}`,
    ...(form.company ? ['Empresa: ' + form.company] : []),
    ...(form.budget ? ['Investimento: ' + form.budget] : []),
    `WhatsApp: ${form.whatsapp || 'Não informado'}`,
    `Tipo de projeto: ${projectTypeLabel(form.projectType)}`,
    '',
    'Mensagem:',
    form.message,
  ].join('\n')
}

type FormErrors = Partial<Record<keyof ContactFormData, string>>

function validate(form: ContactFormData): FormErrors {
  const errors: FormErrors = {}
  if (form.name.trim().length < 2) {
    errors.name = 'Por favor, informe seu nome.'
  }
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Por favor, informe um e-mail válido.'
  }
  const digits = form.whatsapp.replace(/\D/g, '')
  if (!/^[1-9]\d[2-9]\d{7,8}$/.test(digits) || /^(\d)\1+$/.test(digits)) {
    errors.whatsapp = 'Informe um WhatsApp com DDD.'
  }
  if (!form.projectType) {
    errors.projectType = 'Por favor, selecione o tipo de projeto.'
  }
  if (form.message.trim().length < 10) {
    errors.message = 'Por favor, descreva seu projeto (mínimo 10 caracteres).'
  }
  return errors
}

export function Contact() {
  const [form, setForm] = useState<ContactFormData>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [leadMessage, setLeadMessage] = useState('')
  const [leadSubject, setLeadSubject] = useState('')

  const requestId = useRef('')
  const started = useRef(false)
  const [failed, setFailed] = useState(false)

  const updateField = (field: keyof ContactFormData, value: string) => {
    if (!started.current) {
      track('form_start')
      started.current = true
    }
    requestId.current = ''
    setSubmitted(false)
    setFailed(false)
    setSubmitState('idle')
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitState === 'loading' || (apiOrigin && submitted && !failed)) return
    const nextErrors = validate(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setSubmitState('error')
      track('form_validation_error')
      const firstField = Object.keys(nextErrors)[0]
      document.getElementById(firstField)?.focus()
      return
    }

    setSubmitState('loading')
    const message = buildLeadMessage(form)
    const subject = `Orçamento — ${projectTypeLabel(form.projectType)} — ${form.name}`
    setLeadMessage(message)
    setLeadSubject(subject)

    setFailed(false)
    setSubmitted(false)
    if (apiOrigin) {
      try {
        requestId.current ||= crypto.randomUUID()
        const website = new FormData(event.currentTarget).get('website')
        track('lead_attempt')
        await saveLead({ ...form, requestId: requestId.current, website })
        started.current = false
      } catch {
        setSubmitState('error')
        setFailed(true)
        setSubmitted(true)
        track('form_delivery_error')
        return
      }
    } else {
      track('form_whatsapp')
      window.open(whatsappLink(message), '_blank', 'noopener,noreferrer')
    }
    setSubmitState('success')
    setSubmitted(true)
  }

  return (
    <section id="contato" className="relative overflow-hidden py-20 sm:py-28" aria-labelledby="contato-title">
      <div className="relative z-[2] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div className="reveal">
            <span className="pixel-label">Vamos conversar</span>
            <h2
              id="contato-title"
              className="luxury-title mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white"
            >
              O que você quer que seu site faça?
            </h2>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
              Conte o que sua empresa oferece e o que você quer melhorar. Retorno em até 24h úteis com uma proposta sem compromisso.
            </p>

            <ul className="mt-8 space-y-4">
              {[
                {
                  title: 'Orçamento gratuito',
                  text: 'Análise do seu projeto sem custo e sem compromisso.',
                },
                {
                  title: 'Resposta rápida',
                  text: 'Retorno em até 24h úteis — geralmente bem antes.',
                },
                {
                  title: 'Papo direto',
                  text: 'Você fala com quem vai desenvolver o projeto.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span
                    className="mt-1 grid h-8 w-8 shrink-0 place-items-center border-2 border-black bg-ciano font-pixel text-[10px] text-black shadow-pixel-sm dark:border-white/30 dark:bg-roxo dark:text-white"
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                data-cta-source="contact" href={whatsappLink('Olá! Gostaria de solicitar um orçamento para um site.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <WhatsAppIcon />
                Falar no WhatsApp
              </a>
              <a href={`mailto:${BRAND.email}`} className="btn-secondary">
                <MailIcon />
                Enviar e-mail
              </a>
            </div>
          </div>

          <div className="reveal">
            <form
              onSubmit={handleSubmit}
              className="border-2 border-black bg-white p-6 shadow-pixel dark:border-white/30 dark:bg-ink-850 sm:p-8"
              noValidate
              aria-describedby="form-note"
            >
              <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Solicite seu orçamento
              </h3>
              <p id="form-note" className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Campos marcados com{' '}
                <span className="text-ciano" aria-hidden="true">
                  *
                </span>
                <span className="sr-only">asterisco</span> são obrigatórios.
              </p>

              <fieldset disabled={import.meta.env.SSR || submitState === 'loading'} className="mt-6 min-w-0 space-y-5">
                <input hidden name="website" autoComplete="off" tabIndex={-1} />
                <div>
                  <label htmlFor="name" className="form-label">
                    Nome completo{' '}
                    <span className="text-ciano" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="name" maxLength={100}
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    className="form-input"
                    placeholder="Como devo te chamar?"
                    aria-required="true"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                  {errors.name ? (
                    <p className="form-error" id="name-error" role="alert">
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="email" className="form-label">
                    E-mail (opcional)
                  </label>
                  <input
                    id="email" maxLength={254}
                    name="email"
                    type="email"
                    autoComplete="email"
                    className="form-input"
                    placeholder="voce@empresa.com.br"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                  />
                  {errors.email ? (
                    <p className="form-error" id="email-error" role="alert">
                      {errors.email}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="whatsapp" className="form-label">
                    WhatsApp *
                  </label>
                  <input
                    id="whatsapp"
                    name="whatsapp"
                    type="tel"
                    required
                    aria-invalid={Boolean(errors.whatsapp)}
                    aria-describedby={errors.whatsapp ? 'whatsapp-error' : undefined}
                    autoComplete="tel"
                    className="form-input"
                    placeholder="(31) 9XXXX-XXXX"
                    value={form.whatsapp}
                    onChange={(e) => updateField('whatsapp', maskPhone(e.target.value))}
                  />
                  {errors.whatsapp && <p className="form-error" role="alert" id="whatsapp-error">{errors.whatsapp}</p>}
                </div>

                <div>
                  <label htmlFor="projectType" className="form-label">
                    Tipo de projeto{' '}
                    <span className="text-ciano" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id="projectType"
                    name="projectType"
                    required
                    className="form-input"
                    aria-required="true"
                    aria-invalid={Boolean(errors.projectType)}
                    aria-describedby={errors.projectType ? 'projectType-error' : undefined}
                    value={form.projectType}
                    onChange={(e) => updateField('projectType', e.target.value)}
                  >
                    {PROJECT_TYPES.map((option) => (
                      <option key={option.value} value={option.value} disabled={option.value === ''}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errors.projectType ? (
                    <p className="form-error" id="projectType-error" role="alert">
                      {errors.projectType}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="message" className="form-label">
                    Conte sobre o projeto{' '}
                    <span className="text-ciano" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <textarea
                    id="message" maxLength={3000}
                    name="message"
                    rows={4}
                    required
                    className="form-input resize-y"
                    placeholder="Objetivo, prazo, referências... quanto mais detalhes, melhor!"
                    aria-required="true"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                    value={form.message}
                    onChange={(e) => updateField('message', e.target.value)}
                  />
                  {errors.message ? (
                    <p className="form-error" id="message-error" role="alert">
                      {errors.message}
                    </p>
                  ) : null}
                </div>
                <details>
                  <summary className="cursor-pointer text-sm">Empresa e investimento (opcionais)</summary>
                  <label className="form-label mt-3" htmlFor="company">Empresa</label>
                  <input className="form-input" id="company" autoComplete="organization" maxLength={120}
                    value={form.company} onChange={e => updateField('company', e.target.value)} />
                  <label className="form-label mt-3" htmlFor="budget">Faixa de investimento</label>
                  <input className="form-input" id="budget" maxLength={80}
                    value={form.budget} onChange={e => updateField('budget', e.target.value)} />
                </details>
              </fieldset>

              <button
                type="submit"
                className={`btn-primary mt-6 w-full ${submitState === 'error' ? 'form-shake' : ''}`}
                disabled={import.meta.env.SSR || submitState === 'loading' || Boolean(apiOrigin && submitted && !failed)}
                aria-busy={submitState === 'loading'}
              >
                {submitState === 'loading' ? (
                  <>
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                    Enviando...
                  </>
                ) : submitState === 'success' ? (
                  <>
                    <span aria-hidden="true">✓</span>
                    {apiOrigin ? 'Recebido' : 'Pronto'}
                  </>
                ) : (
                  <>
                    Enviar solicitação
                    <ArrowRight />
                  </>
                )}
              </button>

              <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Ao enviar este formulário, você concorda com o uso dos dados apenas para retorno
                comercial, conforme a{' '}
                <a href="#privacidade" className="underline hover:text-ciano">
                  Política de Privacidade (LGPD)
                </a>
                .
              </p>

              {submitted ? (
                <div
                  id="form-success"
                  className="mt-6 border-2 border-black bg-ciano/20 p-4 text-slate-800 dark:border-white/30 dark:bg-roxo/20 dark:text-slate-100"
                  role="status"
                  aria-live="polite"
                >
                  <p className="font-semibold">{failed ? 'Não foi possível confirmar o envio.' : apiOrigin ? 'Solicitação recebida!' : 'Quase lá! 🎉'}</p>
                  <p className="mt-1 text-sm">
                    {failed ? 'Tente novamente ou use um dos canais abaixo. Seus dados continuam no formulário.'
                      : apiOrigin ? 'Vou analisar seu projeto e entrar em contato. Se preferir, continue a conversa abaixo.'
                      : 'Escolha como enviar a sua mensagem — o conteúdo já está preenchido.'}
                  </p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <a
                      data-cta-source={failed ? 'form_error' : 'form_result'} href={whatsappLink(leadMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Enviar no WhatsApp
                    </a>
                    <a href={mailtoLink(leadSubject, leadMessage)} className="btn-secondary">
                      <MailIcon className="h-4 w-4" />
                      Enviar por e-mail
                    </a>
                  </div>
                  <button
                    type="button"
                    className="mt-3 text-sm underline opacity-80 hover:opacity-100"
                    onClick={() => {
                      setSubmitted(false)
                      setForm(EMPTY_FORM)
                      setLeadMessage('')
                      setLeadSubject('')
                    }}
                  >
                    Preencher outro formulário
                  </button>
                </div>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
