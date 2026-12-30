export type ChapterId =
  | 'entry'
  | 'identity'
  | 'projects'
  | 'technology'
  | 'journey'
  | 'connection'

export interface ChapterMeta {
  id: ChapterId
  index: string
  title: string
  navLabel: string
  /** High-level architectural role only — no invented personal or project data. */
  summary: string
}

export type QualityTier = 'high' | 'medium' | 'low'
