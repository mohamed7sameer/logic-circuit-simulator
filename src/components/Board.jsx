import { useEffect, useMemo, useState } from 'react'
import { BOARD_H, BOARD_W, TYPES, inPos, inputLabel, outPos } from '../logic'
import GateIcon from './GateIcon'

const SYMBOLS = new Set(['AND', 'OR', 'NOT', 'NAND', 'XOR'])

function CircuitNode({ node, nodes, selected, pending, value, onPointerDown, onOutputPort, onInputPort, onHover, onLeave }) {
  const spec = TYPES[node.type]
  const label =
    node.type === 'INPUT'
      ? `مدخل ${inputLabel(nodes, node)} قيمته ${node.value}`
      : node.type === 'OUT'
        ? `مخرج قيمته ${value}`
        : spec.fixed !== undefined
          ? `${spec.name} قيمته ${spec.fixed}`
          : `${spec.name} خرجه ${value}`
  let body
  if (node.type === 'INPUT') {
    body = (
      <>
        <div className="nm">{inputLabel(nodes, node)}</div>
        <div className="big">{node.value}</div>
      </>
    )
  } else if (node.type === 'OUT') {
    body = (
      <>
        <div className="nm">OUT</div>
        <div className="big">{value}</div>
      </>
    )
  } else if (spec.fixed !== undefined) {
    body = (
      <>
        <div className="nm">{spec.label}</div>
        <div className="big">{spec.fixed}</div>
      </>
    )
  } else {
    body = <GateIcon type={node.type} board />
  }

  return (
    <div
      className={`node t-${node.type}${SYMBOLS.has(node.type) ? ' symbol' : ''}${selected ? ' sel' : ''}`}
      role="group"
      aria-label={label}
      style={{ left: node.x, top: node.y, width: spec.w, height: spec.h }}
      onPointerDown={(event) => {
        if (event.target.closest('.port')) return
        onPointerDown(event, node)
      }}
      onMouseEnter={(event) => onHover(node.id, event)}
      onMouseLeave={onLeave}
    >
      {body}
      {spec.n > 0 && node.type !== 'OUT' ? (
        <span className={`pill ${value ? 'on' : 'off'}`}>{value}</span>
      ) : null}
      {Array.from({ length: spec.n }, (_, index) => (
        <div
          key={index}
          className={`port in${node.ins[index] != null ? ' linked' : ''}`}
          role="button"
          aria-label={`مدخل ${index + 1} لـ ${spec.name}`}
          style={{ left: -7, top: (spec.h * (index + 1)) / (spec.n + 1) - 7 }}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onInputPort(node.id, index)
          }}
        />
      ))}
      {node.type !== 'OUT' ? (
        <div
          className={`port out${pending ? ' pending' : ''}`}
          role="button"
          aria-label={`مخرج ${node.type === 'INPUT' ? inputLabel(nodes, node) : spec.label || node.type}`}
          style={{ left: spec.w - 7, top: spec.h / 2 - 7 }}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onOutputPort(node.id)
          }}
        />
      ) : null}
    </div>
  )
}

export default function Board({
  boardRef,
  nodes,
  cache,
  selected,
  pending,
  onPointerDownNode,
  onEmptyPointerDown,
  onOutputPort,
  onInputPort,
  onHoverNode,
  onHoverWire,
  onLeaveHover,
  onDropType,
}) {
  const [boardSize, setBoardSize] = useState({ w: BOARD_W, h: BOARD_H })

  useEffect(() => {
    const el = boardRef.current
    if (!el || typeof ResizeObserver === 'undefined') return undefined
    const update = () => {
      setBoardSize({
        w: Math.max(1, Math.round(el.clientWidth)),
        h: Math.max(1, Math.round(el.clientHeight)),
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [boardRef])

  const wires = useMemo(() => {
    const byId = new Map(nodes.map((node) => [node.id, node]))
    const next = []
    nodes.forEach((node) => {
      node.ins.forEach((src, index) => {
        if (src == null) return
        const source = byId.get(src)
        if (!source) return
        const from = outPos(source)
        const to = inPos(node, index)
        next.push({
          key: `${node.id}-${index}`,
          d: `M${from.x} ${from.y} C${from.x + 70} ${from.y} ${to.x - 70} ${to.y} ${to.x} ${to.y}`,
          value: cache.get(src) ?? 0,
        })
      })
    })
    return next
  }, [nodes, cache])

  return (
    <div className="card board-wrap">
      <div
        ref={boardRef}
        className="board"
        onPointerDown={(event) => {
          if (event.target.closest('.node') || event.target.closest('.port')) return
          onEmptyPointerDown()
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          const type = event.dataTransfer.getData('text/plain')
          if (!TYPES[type] || !boardRef.current) return
          const rect = boardRef.current.getBoundingClientRect()
          const spec = TYPES[type]
          onDropType(type, event.clientX - rect.left - spec.w / 2, event.clientY - rect.top - spec.h / 2)
        }}
      >
        <svg className="wires" viewBox={`0 0 ${boardSize.w} ${boardSize.h}`} width="100%" height="100%">
          {wires.map((wire) => (
            <g key={wire.key}>
              <path d={wire.d} className={`wire ${wire.value ? 'hi' : 'lo'}`} />
              <path
                d={wire.d}
                className="hit"
                onMouseEnter={(event) => onHoverWire(wire.value, event)}
                onMouseLeave={onLeaveHover}
              />
            </g>
          ))}
        </svg>
        {nodes.map((node) => (
          <CircuitNode
            key={node.id}
            node={node}
            nodes={nodes}
            selected={selected === node.id}
            pending={pending === node.id}
            value={cache.get(node.id) ?? 0}
            onPointerDown={onPointerDownNode}
            onOutputPort={onOutputPort}
            onInputPort={onInputPort}
            onHover={onHoverNode}
            onLeave={onLeaveHover}
          />
        ))}
      </div>
    </div>
  )
}
