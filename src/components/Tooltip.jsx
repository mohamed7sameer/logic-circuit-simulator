import { useLayoutEffect, useRef } from 'react'

function placeTip(tip, x, y) {
  const width = tip.offsetWidth || 260
  let left = x + 16
  if (left + width > window.innerWidth - 8) left = x - width - 16
  tip.style.left = `${Math.max(8, left)}px`
  tip.style.top = `${y + 16}px`
}

export default function Tooltip({ mouseRef, children }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const tip = ref.current
    if (!tip) return undefined
    placeTip(tip, mouseRef.current.x, mouseRef.current.y)
    const onMove = (event) => placeTip(tip, event.clientX, event.clientY)
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mouseRef, children])

  if (!children) return null

  return (
    <div ref={ref} className="tip">
      {children}
    </div>
  )
}
