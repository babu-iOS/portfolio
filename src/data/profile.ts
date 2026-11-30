/**
 * Typed access to the site content.
 *
 * ✏️  To change any text, link, app or skill, edit `src/content/content.json` —
 *     not this file. This file only describes the shape of that JSON so the
 *     build catches typos (e.g. a missing field).
 */
import content from '../content/content.json'

export type SkillGroup = {
  id: string
  title: string
  blurb: string
  icon: 'code' | 'layers' | 'wrench' | 'plug' | 'gauge'
  items: { name: string; note: string }[]
}

export type Job = {
  id: string
  company: string
  role: string
  location: string
  start: string
  end: string
  duration: string
  current?: boolean
  summary: string
  points: string[]
  tech: string[]
}

export type AppProject = {
  id: string
  name: string
  fullName?: string
  publisher: string
  category: string
  storeGenre: string
  description: string
  features: string[]
  contribution: string[]
  highlight: string
  tech: string[]
  appStoreUrl: string
  linkLabel: string
  icon: string
  screenshots: string[]
  accent: [string, string]
}

export type CompanyGroup = {
  id: string
  company: string
  shortName: string
  role: string
  period: string
  location: string
  intro: string
  apps: AppProject[]
}

export type SectionHeading = { eyebrow: string; title: string; subtitle?: string }
export type PrincipleIcon = 'layers' | 'gauge' | 'users' | 'book'

type Content = {
  profile: {
    name: string
    firstName: string
    title: string
    tagline: string
    location: string
    email: string
    phone: string
    phoneHref: string
    resume: string
    photo: string
    photoFallback: string
    currentRole: string
    summary: string
    languages: string[]
    social: { linkedin: string; github: string }
  }
  nav: { id: string; label: string }[]
  hero: { greeting: string; headline: [string, string]; intro: string; buttons: { work: string; resume: string; contact: string } }
  stats: { value: string; label: string }[]
  xcode: SectionHeading & { fileName: string; files: string[]; code: string[]; badges: [string, string]; themeHint: string }
  about: {
    eyebrow: string
    title: string
    lead: string
    paragraphs: string[]
    principles: { icon: PrincipleIcon; title: string; text: string }[]
    journeyTitle: string
    journey: { year: string; text: string }[]
  }
  skillsSection: SectionHeading
  skills: SkillGroup[]
  experienceSection: SectionHeading
  experience: Job[]
  work: { eyebrow: string; title: [string, string]; intro: string[]; stats: { value: string; label: string }[]; disclaimer: string }
  companies: CompanyGroup[]
  achievementsSection: SectionHeading
  awards: { title: string; period: string; text: string }[]
  education: { degree: string; school: string; period: string }
  contact: {
    eyebrow: string
    title: [string, string]
    intro: string
    formTitle: string
    formSubtitle: string
    quickSubjects: string[]
    messagePlaceholder: string
    note: string
    sent: string
  }
}

const c = content as unknown as Content

export const profile = c.profile
export const nav = c.nav
export const hero = c.hero
export const stats = c.stats
export const xcode = c.xcode
export const about = c.about
export const skillsSection = c.skillsSection
export const skills = c.skills
export const experienceSection = c.experienceSection
export const experience = c.experience
export const work = c.work
export const portfolioIntro = c.work.intro
export const portfolioStats = c.work.stats
export const companies = c.companies
export const achievementsSection = c.achievementsSection
export const awards = c.awards
export const education = c.education
export const contact = c.contact
