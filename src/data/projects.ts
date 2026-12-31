export interface ProjectEntry {
  id: string
  index: string
  title: string
  subtitle?: string
  description: string
  stack: readonly string[]
  image?: string
  imageAlt?: string
  liveUrl?: string
  githubUrl?: string
}

/**
 * Verified project records sourced from Sanchit Marwah's repositories,
 * resume PDF, and local assets copied from sanchit-portfolio-v2.
 * No fabricated screenshots or unverified technologies.
 */
export const PROJECTS: readonly ProjectEntry[] = [
  {
    id: 'delhi-ncr-complaint-portal',
    index: '01',
    title: 'Delhi NCR Complaint Portal',
    description:
      'AI-powered civic reporting platform converting plain-language issues into bilingual formal grievance letters routed to municipal departments with PDF export.',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Google Gemini'],
    image: '/images/projects/delhi-complaint-portal.png',
    imageAlt: 'Delhi NCR Complaint Portal department selection interface screenshot',
    liveUrl: 'https://delhi-complaint-portal-fduhfggb8-sanchit0307s-projects.vercel.app/',
    githubUrl: 'https://github.com/Sanchit0307/delhi-complaint-portal',
  },
  {
    id: 'campusvoice',
    index: '02',
    title: 'CampusVoice',
    description:
      'Collaborative campus ideas and feedback platform supporting proposal submission, community upvoting, status timelines, notifications, and moderation analytics.',
    stack: ['React', 'JavaScript', 'Firebase', 'Tailwind CSS'],
    image: '/images/projects/campusvoice.png',
    imageAlt: 'CampusVoice student ideas directory interface screenshot',
    liveUrl: 'https://sanchit0307-campusvoice.vercel.app/',
    githubUrl: 'https://github.com/Sanchit0307/Sanchit0307-campusvoice',
  },
  {
    id: 'annagati',
    index: '03',
    title: 'Annagati',
    subtitle: 'Formerly KisanSetu',
    description:
      'Agricultural technology platform connecting farmers with smart crop procurement, digital tokens, and mandi queue management workflows.',
    stack: ['React', 'JavaScript', 'Firebase', 'Tailwind CSS'],
    image: '/images/projects/annagati.png',
    imageAlt: 'Annagati smart crop procurement landing page screenshot',
    liveUrl: 'https://kisaan-setu-v3.vercel.app/',
    githubUrl: 'https://github.com/Sanchit0307/KisanSetu_V1',
  },
  {
    id: 'daymark',
    index: '04',
    title: 'Daymark',
    description:
      'Personal productivity and learning management application focused on organizing daily development and study workflows.',
    stack: ['React 19', 'Vite', 'React Router', 'Tailwind CSS'],
    githubUrl: 'https://github.com/Sanchit0307/Daymark-',
  },
  {
    id: 'personal-portfolio',
    index: '05',
    title: 'Personal Portfolio',
    description:
      'Astro-based personal portfolio website crafted for fast, structured presentation of projects and background.',
    stack: ['Astro', 'React', 'TypeScript', 'Tailwind CSS'],
    liveUrl: 'https://sanchitmarwahportfolio.vercel.app/',
    githubUrl: 'https://github.com/Sanchit0307/sanchit-portfolio-v2',
  },
] as const

export interface NavItem {
  id: 'home' | 'about' | 'projects' | 'stack' | 'dashboard' | 'certifications' | 'contact'
  label: string
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'stack', label: 'Stack' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
] as const

export const CONTACT_LINKS = {
  email: 'sanchitmarwah03@gmail.com',
  github: 'https://github.com/Sanchit0307',
  linkedin: 'https://www.linkedin.com/in/sanchit-marwah/',
} as const
