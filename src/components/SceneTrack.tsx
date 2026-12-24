import type { ReactNode } from 'react'
import { Divider } from './Engraving'
import { nikahMode, scrollMode } from '../scrollMode'

// The lead and the incoming image share one stationary sheet. The reference
// version and the pre-rendered invitation retain their original document flow.
export function SceneTrack({ name, lead, children }: {
  name:'portrait'|'farewell'; lead?:ReactNode; children:ReactNode
}) {
  if (nikahMode && name === 'portrait') return <div className="jasmine-track">
    <div className="jasmine-sheet">
      <div className="jasmine-family">{lead}<Divider/></div>
      <div className="jasmine-page">{children}</div>
      <div className="jasmine-sides" aria-hidden="true">
        {[1,-1].map(side => <svg key={side} viewBox="0 0 40 112" fill="none" stroke="currentColor">
          <path d="M5 110Q32 85 17 49Q11 31 28 8M21 68Q20 52 35 43M16 34Q15 28 5 22"/>
          <path fill="currentColor" d="M15 88Q1 83 4 66Q14 69 15 88M22 73Q38 70 37 55Q26 59 22 73M10 25Q1 22 3 12Q11 15 10 25"/>
          <path d="M28 9Q18 3 29 1Q38 6 28 9M28 9Q30 14 37 10Q37 5 28 9"/>
        </svg>)}
      </div>
    </div>
  </div>
  if (!scrollMode) return <>{lead}{children}</>
  return <div className={name + '-track story-track'}>
    <div className={name + '-sheet story-sheet'}>
      {lead}
      {name === 'portrait' ? <>
        <div className="portrait-page">{children}</div>
        <div className="arch-divider" aria-hidden="true"><Divider/></div>
      </> : <>
        <svg className="guiding-thread" aria-hidden="true" viewBox="0 0 360 160" preserveAspectRatio="none" fill="none">
          <path pathLength="1" stroke="currentColor" d="M160 0 C160 85 180 67 180 160"/>
        </svg>
        <div className="farewell-page">
          <svg className="canopy" viewBox="0 0 360 80" aria-hidden="true" fill="none" stroke="currentColor">
            {[1,-1].map(side=><g key={side} transform={'translate(180 0) scale('+side+' 1)'}>
              <path pathLength="1" d="M0 18Q67 81 180 3M0 18Q62 105 168 38"/>
              {[28,62,96,132,158].map((x,i)=>{
                const y=[38,47,46,36,22][i]
                return <g key={x} transform={'translate('+x+' '+y+')'}>
                  <path d="M0 0V15L-2 19L0 23L2 19L0 15" fill="currentColor"/>
                </g>
              })}
            </g>)}
          </svg>
          <b className="ember" aria-hidden="true"/>
          {children}
          <div className="gold-rule" aria-hidden="true"/>
        </div>
      </>}
    </div>
  </div>
}

export function JasmineArch() {
  return <svg className="jasmine-arch" viewBox="0 0 340 90" preserveAspectRatio="none" fill="none"
    stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
    {[1,-1].map(side=><g key={side} transform={'translate(170 0) scale('+side+' 1)'}>
      <path pathLength="1" d="M0 3C21 25 60 9 75 33Q115 22 126 50Q159 48 160 89"/>
      <path pathLength="1" strokeWidth=".6" d="M0 10C24 30 59 14 73 39Q112 28 123 55Q154 53 155 89"/>
      <path d="M0 15Q12 22 0 32Q-2 24 0 15" fill="currentColor"/>
    </g>)}
  </svg>
}
