import { useId } from 'react'

const GATES = {
  AND: { hi: '#b7f7cd', mid: '#3ddc6e', lo: '#16a34a' },
  OR: { hi: '#b6f3fb', mid: '#2ec8e6', lo: '#0891b2' },
  NOT: { hi: '#e9d5ff', mid: '#a855f7', lo: '#7c3aed' },
  NAND: { hi: '#fde68a', mid: '#f5b400', lo: '#d97706' },
  XOR: { hi: '#bfdbfe', mid: '#3b82f6', lo: '#1d4ed8' },
}

const TWO = [
  { text: 'A', y: 18 },
  { text: 'B', y: 38 },
]

function Gloss({ id, colors }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={colors.hi} />
      <stop offset="0.38" stopColor={colors.mid} />
      <stop offset="1" stopColor={colors.lo} />
    </linearGradient>
  )
}

function Pins({ labels, x2 }) {
  return labels.map((label) => (
    <g key={label.text}>
      <text x="0" y={label.y + 3.4} className="pin-label">
        {label.text}
      </text>
      <line x1="14" y1={label.y} x2={x2} y2={label.y} className="pin" />
    </g>
  ))
}

function PaletteBody({ type, fill, colors }) {
  if (type === 'AND' || type === 'NAND') {
    const body = 'M36 6 H54 A20 20 0 0 1 54 50 H36 Z'
    return (
      <g>
        <path d={body} fill={fill} />
        {type === 'NAND' ? <circle cx="78.2" cy="28" r="5.2" fill={fill} /> : null}
        <path d="M40 10 H54 A12 12 0 0 1 62 20" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
      </g>
    )
  }

  if (type === 'OR' || type === 'XOR') {
    return (
      <g>
        {type === 'XOR' ? <path d="M27 7 Q43 28 27 49" className="xor-arc" stroke={colors.mid} /> : null}
        <path d="M36 6 Q64 6 80 28 Q64 50 36 50 Q52 28 36 6 Z" fill={fill} />
        <path d="M44 11 Q62 12 72 20" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
      </g>
    )
  }

  return (
    <g>
      <path d="M36 8 L36 48 L70 28 Z" fill={fill} />
      <circle cx="76.5" cy="28" r="5" fill={fill} />
      <path d="M40 14 L58 22" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
    </g>
  )
}

function BoardBody({ type, fill, colors }) {
  if (type === 'AND' || type === 'NAND') {
    const nand = type === 'NAND'
    const left = nand ? 24 : 28
    const mid = nand ? 42 : 48
    const radius = 20
    const apex = mid + radius
    const bubble = apex + 5.4
    return (
      <g>
        <line x1="0" y1="21.33" x2={left + 2} y2="21.33" className="lead" />
        <line x1="0" y1="42.67" x2={left + 2} y2="42.67" className="lead" />
        <path d={`M${left} 12 H${mid} A${radius} ${radius} 0 0 1 ${mid} 52 H${left} Z`} fill={fill} />
        {nand ? <circle cx={bubble} cy="32" r="5.6" fill={fill} /> : null}
        <line x1={nand ? bubble + 5.6 : apex} y1="32" x2="120" y2="32" className="lead" />
        <path
          d={`M${left + 6} 16 H${mid - 2} A12 12 0 0 1 ${mid + 10} 26`}
          fill="none"
          stroke="#fff"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.4"
        />
      </g>
    )
  }

  if (type === 'OR' || type === 'XOR') {
    const xor = type === 'XOR'
    const left = xor ? 34 : 28
    return (
      <g>
        <line x1="0" y1="21.33" x2={xor ? 26 : 40} y2="21.33" className="lead" />
        <line x1="0" y1="42.67" x2={xor ? 26 : 40} y2="42.67" className="lead" />
        {xor ? <path d="M16 12 Q34 32 16 52" className="xor-arc" stroke={colors.mid} /> : null}
        <path d={`M${left} 12 Q72 12 92 32 Q72 52 ${left} 52 Q${left + 18} 32 ${left} 12 Z`} fill={fill} />
        <line x1="92" y1="32" x2="120" y2="32" className="lead" />
        <path d="M48 16 Q66 16 78 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
      </g>
    )
  }

  return (
    <g>
      <line x1="0" y1="32" x2="34" y2="32" className="lead" />
      <path d="M34 14 L34 50 L80 32 Z" fill={fill} />
      <circle cx="86.2" cy="32" r="5.8" fill={fill} />
      <line x1="92" y1="32" x2="120" y2="32" className="lead" />
      <path d="M40 20 L62 28" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
    </g>
  )
}

function SourceIcon({ type }) {
  if (type === 'INPUT') {
    return (
      <g>
        <rect x="28" y="8" width="40" height="40" rx="9" className="src input" />
        <text x="48" y="36" className="digit on">
          1
        </text>
      </g>
    )
  }
  if (type === 'VCC') {
    return (
      <g>
        <rect x="28" y="8" width="40" height="40" rx="9" className="src vcc" />
        <text x="48" y="36" className="digit ink">
          1
        </text>
      </g>
    )
  }
  if (type === 'GND') {
    return (
      <g>
        <rect x="28" y="8" width="40" height="40" rx="9" className="src gnd" />
        <text x="48" y="36" className="digit">
          0
        </text>
      </g>
    )
  }
  return (
    <g>
      <rect x="26" y="8" width="44" height="40" rx="9" className="src out" />
      <path d="M38 28 H58 M52 22 L58 28 L52 34" className="out-arrow" />
    </g>
  )
}

export default function GateIcon({ type, board = false }) {
  const uid = useId().replace(/:/g, '')
  const colors = GATES[type]
  const fillId = `fill-${uid}`
  const shadeId = `shade-${uid}`

  if (!colors) {
    return (
      <svg className="pal-icon" viewBox="0 0 92 56" aria-hidden="true" focusable="false">
        <SourceIcon type={type} />
      </svg>
    )
  }

  const pins = type === 'NOT' ? [{ text: 'A', y: 28 }] : TWO
  const pinEnd = type === 'XOR' ? 34 : type === 'OR' ? 46 : 38

  return (
    <svg
      className={board ? 'board-icon' : 'pal-icon'}
      viewBox={board ? '0 0 120 64' : '0 0 92 56'}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <Gloss id={fillId} colors={colors} />
        <filter id={shadeId} x="-20%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="0.8" floodColor="#041018" floodOpacity="0.5" />
        </filter>
      </defs>
      {board ? null : <Pins labels={pins} x2={pinEnd} />}
      <g filter={`url(#${shadeId})`}>
        {board ? (
          <BoardBody type={type} fill={`url(#${fillId})`} colors={colors} />
        ) : (
          <PaletteBody type={type} fill={`url(#${fillId})`} colors={colors} />
        )}
      </g>
    </svg>
  )
}
