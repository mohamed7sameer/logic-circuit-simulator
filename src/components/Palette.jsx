import { useRef } from 'react'
import { PALETTE } from '../logic'
import GateIcon from './GateIcon'

export default function Palette({ onAdd, onHoverType, onLeave, locked, hint }) {
  const dragged = useRef(false)

  return (
    <aside className="card">
      <h3>لوحة المكونات</h3>
      <p className="muted small">
        {locked
          ? 'وقّف بالماوس عشان تعرف كل بوابة. الإضافة هتفتح بعد ما تظهر المثال.'
          : 'اسحب المكون لجوه اللوحة، أو اضغط عليه عشان يتضاف.'}
      </p>
      {hint ? <p className="hint">اختار مثال واضغط «أظهر المثال» بتاعه.</p> : null}
      <div className="palette-list">
        {PALETTE.map((item) => (
          <button
            key={item.type}
            type="button"
            className="pal"
            draggable
            onClick={() => {
              if (dragged.current) return
              onAdd(item.type)
            }}
            onDragStart={(event) => {
              dragged.current = true
              event.dataTransfer.setData('text/plain', item.type)
              event.dataTransfer.effectAllowed = 'copy'
              onLeave()
            }}
            onDragEnd={() => {
              setTimeout(() => {
                dragged.current = false
              }, 0)
            }}
            onMouseEnter={() => onHoverType(item.type)}
            onMouseLeave={onLeave}
          >
            <GateIcon type={item.type} />
            <span>
              <b>{item.title}</b>
              <small>{item.hint}</small>
            </span>
          </button>
        ))}
      </div>
    </aside>
  )
}
