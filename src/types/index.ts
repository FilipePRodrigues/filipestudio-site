export type Theme = 'light' | 'dark'

export interface Service {
  slug: string
  id: string
  title: string
  description: string
  icon: string
  bullets: string[]
}

export interface Benefit {
  id: string
  title: string
  description: string
  icon: string
}

export interface ProcessStep {
  id: string
  step: string
  title: string
  description: string
}

export interface Metric {
  id: string
  value: string
  label: string
  detail: string
}

export interface PricingTier {
  id: string
  name: string
  description: string
  priceLabel: string
  priceNote: string
  featured: boolean
  features: string[]
  ctaLabel: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface TechItem {
  id: string
  name: string
}

export interface ContactFormData {
  company: string
  budget: string
  name: string
  email: string
  whatsapp: string
  projectType: string
  message: string
}

export type ProjectType =
  | ''
  | 'site-institucional'
  | 'landing-page'
  | 'redesign'
  | 'manutencao'
  | 'outro'
