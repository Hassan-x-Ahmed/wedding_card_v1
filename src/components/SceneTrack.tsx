import type { ReactNode } from 'react'
import { scrollMode } from '../scrollMode'

export function SceneTrack({ name, children }: { name:'portrait'|'farewell'; children: ReactNode }) {
  return scrollMode ? <div className={name + '-track'}>{children}</div> : <>{children}</>
}
