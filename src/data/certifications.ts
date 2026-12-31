export type CertificateAssetType = 'image' | 'pdf'

export interface CertificateEntry {
  id: string
  index: string
  title: string
  issuer: string
  date?: string
  type?: string
  achievement?: string
  featured?: boolean
  assetPath: string
  assetType: CertificateAssetType
  downloadFilename: string
  alt: string
}

/**
 * Centralized, verified certificate records for Sanchit Marwah.
 * BuildLab '26 is ordered first and marked featured (1st Rank result).
 * No fabricated verification URLs, certificate IDs, dates, or fake images.
 */
export const CERTIFICATIONS: readonly CertificateEntry[] = [
  {
    id: 'buildlab-2026',
    index: '01',
    title: "BuildLab '26 – First Rank, Beginner Track",
    issuer: 'Techspace, SRM University Sonepat',
    date: 'October 2026',
    achievement: '1st Rank',
    featured: true,
    assetPath: '/certificates/Sanchit%20Marwah.pdf',
    assetType: 'pdf',
    downloadFilename: 'Sanchit_Marwah_BuildLab_2026_First_Rank.pdf',
    alt: "BuildLab '26 First Rank Beginner Track certificate PDF",
  },
  {
    id: 'tata-data-visualisation',
    index: '02',
    title: 'Data Visualisation: Empowering Business with Effective Insights',
    issuer: 'Tata Group / Forage',
    date: 'July 20, 2026',
    type: 'Certificate of Completion',
    assetPath:
      '/certificates/MyXvBcppsW2FkNYCX_ifobHAoMjQs9s6bKS_6a514339a0e8399451cd8250_1784575094505_completion_certificate.pdf',
    assetType: 'pdf',
    downloadFilename: 'Sanchit_Marwah_Tata_Data_Visualisation.pdf',
    alt: 'Data Visualisation: Empowering Business with Effective Insights certificate PDF from Tata Group / Forage',
  },
  {
    id: 'srm-builds-7',
    index: '03',
    title: 'SRM Builds 7.0',
    issuer: 'SRM University Delhi-NCR',
    type: 'Offline Round Participation',
    assetPath: '/certificates/Screenshot%202026-12-31%20161727.png',
    assetType: 'image',
    downloadFilename: 'Sanchit_Marwah_SRM_Builds_7.png',
    alt: 'SRM Builds 7.0 offline round participation certificate from SRM University Delhi-NCR',
  },
  {
    id: 'sih-2025',
    index: '04',
    title: 'Smart India Hackathon 2025 – Internal Hackathon',
    issuer: 'CIiE, SRM University Delhi-NCR',
    date: 'September 2025',
    type: 'Participation Certificate',
    assetPath: '/certificates/Screenshot%202026-12-31%20161747.png',
    assetType: 'image',
    downloadFilename: 'Sanchit_Marwah_SIH_2025_Internal_Hackathon.png',
    alt: 'Smart India Hackathon 2025 Internal Hackathon participation certificate from CIiE, SRM University Delhi-NCR',
  },
] as const
