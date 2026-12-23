import type { ReactNode } from 'react'
import { scrollMode } from '../scrollMode'

export function SceneTrack({ name, children }: { name:'portrait'|'farewell'; children: ReactNode }) {
  if (!scrollMode) return <>{children}</>
  return <div className={name + '-track'}>
    {name === 'portrait' ? <div className="portrait-sheet">{children}</div> : children}
  </div>
}
