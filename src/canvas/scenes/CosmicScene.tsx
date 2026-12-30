import { CosmicBackdrop } from '@/canvas/world/CosmicBackdrop'
import { ConstellationLines } from '@/canvas/world/ConstellationLines'
import { CosmicStarfield } from '@/canvas/world/CosmicStarfield'

interface CosmicSceneProps {
  reducedMotion: boolean
  isCompact: boolean
}

export function CosmicScene({ reducedMotion, isCompact }: CosmicSceneProps) {
  return (
    <group>
      <CosmicBackdrop />
      <CosmicStarfield reducedMotion={reducedMotion} isCompact={isCompact} />
      <ConstellationLines reducedMotion={reducedMotion} isCompact={isCompact} />
    </group>
  )
}
