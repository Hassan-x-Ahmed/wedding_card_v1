import { useState } from 'react'
import type { SymbolName } from '../data/wedding'

export function Seal({ lazy = false }: { lazy?: boolean }) {
  const [failed, setFailed] = useState(false)
  return <span className="seal" aria-hidden="true">
    <span className="recess">
      {failed ? <span className="initials">A│A</span> :
        <img loading={lazy ? "lazy" : "eager"} width="365" height="283" src={import.meta.env.BASE_URL + 'monogram.png'} alt="" onError={() => setFailed(true)}/>}
    </span>
    <span className="shine"/>
  </span>
}

const paths: Record<SymbolName, string> = {
  lantern: 'M14 6V4a2 2 0 0 1 4 0v2M7 12l9-7 9 7H7l2 13h14l2-13M12 12l1 13m7-13-1 13M6 28h20M16 25v-5m0 0q-4-1 0-5 4 4 0 5',
  procession: 'M3 13Q5 8 12 10Q18 12 19 7L24 3v5l4 4-2 2-4-1-2 7-2 1-1 8m-2 0-1-9H9L6 28m-4 0 3-10v-5q-4 0-3 8m5-11 2 6 6 1 2-7M11 9V5m-4 0q4-6 8 0Z',
  dish: 'M2 23h28l-3 3H5ZM4 21a12 12 0 0 1 24 0M8 19q1-5 6-6M16 9V7m-2-2a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  car: 'M4 13l3-7h18l3 7m-24 0h24l2 4v8H2v-8l2-4ZM4 25v3h4v-3m16 0v3h4v-3M5 17h4v3H5zm18 0h4v3h-4zM9 6l7 7 7-7M13 21h6M15 6l-4-3m6 3 4-3',
  arch: 'M2 28h28M5 28V14Q3 9 9 9 9 5 16 2 23 5 23 9 29 9 27 14v14M9 28V14Q9 10 16 7 23 10 23 14v14M5 24q-5-2-4-7 4 0 4 7M27 24q5-2 4-7-4 0-4 7',
  setting: 'M3 4v8q3 4 6 0V4M6 4v24M27 4q-4 6-3 13h3v11zM11 16a5 8 0 1 0 10 0 5 8 0 1 0-10 0',
  camera: 'M2 10h6l3-5h10l3 5h6v17H2ZM10 18a6 6 0 1 0 12 0 6 6 0 1 0-12 0M13 18q0-3 3-3m9-2h2M4 7h3',
  jasmine: 'M16 12C4-2 28-2 16 12ZM20 15C29-1 37 21 20 15ZM18 20C36 22 17 37 18 20ZM14 20C15 37-4 22 14 20ZM12 15C-5 21 3-1 12 15ZM13 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
}

export function Icon({ name }: { name: SymbolName }) {
  return <svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.45" fill="none">
    <path pathLength="1" d={paths[name]}/>
    {name === 'camera' && <circle className="lens" cx="16" cy="18" r="3" fill="currentColor" stroke="none"/>}
  </svg>
}

export function Chandelier({ small = false }: { small?: boolean }) {
  return <svg aria-hidden="true" className={'chandelier ' + (small ? 'small' : '')} viewBox="0 0 150 180" stroke="currentColor" strokeWidth="1" fill="none">
    <path d="M75 0V113M71 28h8l-4 9ZM60 57Q75 53 75 38Q75 53 90 57Z M65 60H85M75 60Q54 80 75 101Q96 80 75 60Z M75 62Q65 80 75 96Q85 80 75 62Z M60 109Q75 104 90 109L75 125Z"/>
    {[1,-1].map(d => <g key={d} transform={`translate(75 0) scale(${d} 1)`}>
      <path d="M0 49Q17 88 58 87M0 51Q17 99 58 87M0 51Q17 94 58 87M0 67Q14 109 42 92M0 75Q10 117 27 103" strokeDasharray="1 2" strokeWidth="2"/>
      {[0,1,2].map(i => <g key={i} className="candle-row" transform={`translate(0 ${i*9}) scale(${1-i*.26} ${1-i*.06})`}>
        <path d="M1 104C26 80 23 122 48 110C65 102 44 90 43 99Q42 104 48 102M49 110Q63 105 58 88M50 88h16l-8 6Z M56 88V74h4v14M58 73q-6-2 0-11 6 9 0 11" />
        <path d="M56 107v14l-3 6 3 5 3-5-3-6M33 111v11l-3 6 3 5 3-5-3-6M56 114Q46 133 33 117" strokeWidth="1.25"/>
        <ellipse cx="58" cy="69" rx="1.8" ry="4" className="flame"/>
      </g>)}
    </g>)}
    <path d="M75 121v35l-5 9 5 8 5-8-5-9M55 127Q75 147 95 127M55 129Q75 170 95 129" strokeDasharray="2 1"/>
    <path d="M72 148l3-5 3 5-3 5Z" fill="currentColor"/>
  </svg>
}
