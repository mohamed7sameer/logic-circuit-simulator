import { useEffect, useMemo, useRef, useState } from 'react'
import Board from './components/Board'
import Lesson from './components/Lesson'
import LessonNav from './components/LessonNav'
import NumberingLesson from './components/NumberingLesson'
import NumberingWorkbench from './components/NumberingWorkbench'
import Palette from './components/Palette'
import Sidebar from './components/Sidebar'
import Tooltip from './components/Tooltip'
import GateDetails, { LiveLine } from './components/GateDetails'
import { EXAMPLES, createExample, exampleById } from './examples'
import { circuitFromFormula, toOverlineFormula } from './formulaCircuit'
import { numberingExampleById } from './numberingExamples'
import { lessonById } from './lessons'
import {
  BOARD_H,
  BOARD_W,
  TYPES,
  clampNodePosition,
  dependsOn,
  evaluate,
  inputLabel,
} from './logic'
import drAhmedSalama from './image/dr-ahmed-salama.jpg'

function rememberPointer(mouseRef, event) {
  mouseRef.current = { x: event.clientX, y: event.clientY }
}

function cloneNodes(list) {
  return list.map((node) => ({ ...node, ins: node.ins.slice() }))
}

export default function App() {
  const [lessonId, setLessonId] = useState('numbering')
  const [nodes, setNodes] = useState([])
  const [selected, setSelected] = useState(null)
  const [pending, setPending] = useState(null)
  const [edited, setEdited] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [showExample, setShowExample] = useState(false)
  const [paletteHint, setPaletteHint] = useState(false)
  const [message, setMessage] = useState({ text: '' })
  const [hover, setHover] = useState(null)
  const [photoOpen, setPhotoOpen] = useState(false)
  const [headingTitle, setHeadingTitle] = useState('')
  const [titleOverrides, setTitleOverrides] = useState({})
  const [isFullscreen, setIsFullscreen] = useState(false)

  const uidRef = useRef(0)
  const boardsRef = useRef({})
  const boardRef = useRef(null)
  const appRef = useRef(null)
  const nodesRef = useRef(nodes)
  const dragRef = useRef(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const formulaTimerRef = useRef(null)
  nodesRef.current = nodes

  const cache = useMemo(() => evaluate(nodes), [nodes])
  const activeGateExample = exampleById(activeId)
  const activeNumberingExample = numberingExampleById(activeId)
  const rawActiveExample = lessonId === 'gates' ? activeGateExample : activeNumberingExample
  const activeExample = useMemo(() => {
    if (!rawActiveExample) return null
    const title = titleOverrides[rawActiveExample.id]
    if (title == null) return rawActiveExample
    return { ...rawActiveExample, title, formula: title }
  }, [rawActiveExample, titleOverrides])
  const activeLesson = lessonById(lessonId)
  const gatesBoardOpen = lessonId === 'gates' && showExample
  const numberingLabOpen = lessonId === 'numbering' && showExample && Boolean(activeNumberingExample)
  const exampleOpen = gatesBoardOpen || numberingLabOpen
  // On the gates board the heading is the editable formula (drives the circuit).
  // Elsewhere it stays the lesson/example title.
  const sourceTitle = gatesBoardOpen && activeExample
    ? toOverlineFormula(activeExample.formula)
    : numberingLabOpen && activeExample
      ? activeExample.title
      : activeLesson.title

  useEffect(() => {
    setHeadingTitle(sourceTitle)
  }, [sourceTitle])

  function applyFormulaToBoard(value) {
    if (lessonId !== 'gates' || !showExample || !activeId) return
    const built = circuitFromFormula(value, { previousNodes: nodesRef.current })
    if (!built.ok) return
    uidRef.current = built.nextId
    setNodes(built.nodes)
    setSelected(null)
    setPending(null)
    setHover(null)
    setEdited(true)
    setMessage({ text: 'الدائرة اتبنت من المعادلة اللي فوق.' })
  }

  function handleHeadingChange(value) {
    const next = gatesBoardOpen ? toOverlineFormula(value) : value
    setHeadingTitle(next)
    if (exampleOpen && activeId) {
      setTitleOverrides((prev) => ({ ...prev, [activeId]: next }))
    }
    if (formulaTimerRef.current) window.clearTimeout(formulaTimerRef.current)
    if (gatesBoardOpen && activeId) {
      formulaTimerRef.current = window.setTimeout(() => applyFormulaToBoard(next), 350)
    }
  }

  useEffect(() => {
    return () => {
      if (formulaTimerRef.current) window.clearTimeout(formulaTimerRef.current)
    }
  }, [])

  useEffect(() => {
    function syncFullscreen() {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
        return
      }
      const target = appRef.current ?? document.documentElement
      await target.requestFullscreen()
    } catch {
      setMessage({ text: 'المتصفح رفض وضع الشاشة الكاملة.', kind: 'warn' })
    }
  }

  function selectLesson(id) {
    if (id === lessonId) return
    if (showExample && activeId && lessonId === 'gates') {
      boardsRef.current[activeId] = {
        nodes: cloneNodes(nodes),
        nextId: uidRef.current,
        edited,
      }
    }
    setShowExample(false)
    setPaletteHint(false)
    setPending(null)
    setSelected(null)
    setHover(null)
    setActiveId(null)
    setLessonId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function revealNumberingExample(id) {
    const example = numberingExampleById(id)
    if (!example) return
    setActiveId(id)
    setShowExample(true)
    setPaletteHint(false)
    setMessage({
      text:
        example.kind === 'concepts'
          ? 'المثال اتفتح. جرّب القواعد الأربع وبعدين جاوب الأسئلة.'
          : example.kind === 'summary'
            ? 'المثال اتفتح. راجع الطرق، جرّب تجميع البتات، وبعدين جاوب.'
            : example.kind === 'practice-hub'
              ? 'المثال اتفتح. اختَر تمرين من الملف وامشي الخطوات.'
              : example.kind === 'arithmetic-hub'
                ? 'المثال اتفتح. اختَر عملية وأكّد الناتج.'
                : example.kind === 'positional-hub'
                  ? 'المثال اتفتح. اختَر قاعدة وفكّك الأوزان خانة خانة.'
                  : 'المثال اتفتح. امشي الخطوات وبعدين أكّد الناتج.',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (!activeId || lessonId !== 'gates' || !showExample) return
    boardsRef.current[activeId] = {
      nodes: cloneNodes(nodes),
      nextId: uidRef.current,
      edited,
    }
  }, [activeId, nodes, edited, lessonId, showExample])

  useEffect(() => {
    if (!photoOpen) return
    const onKey = (event) => {
      if (event.key === 'Escape') setPhotoOpen(false)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [photoOpen])

  useEffect(() => {
    const onMove = (event) => {
      rememberPointer(mouseRef, event)
      const drag = dragRef.current
      if (!drag || !boardRef.current) return
      if (!drag.moved && Math.abs(event.clientX - drag.sx) + Math.abs(event.clientY - drag.sy) < 5) return
      drag.moved = true
      const node = nodesRef.current.find((item) => item.id === drag.id)
      if (!node) return
      const spec = TYPES[node.type]
      const rect = boardRef.current.getBoundingClientRect()
      const x = Math.max(0, Math.min(event.clientX - rect.left - drag.ox, rect.width - spec.w))
      const y = Math.max(0, Math.min(event.clientY - rect.top - drag.oy, rect.height - spec.h))
      if (node.x === x && node.y === y) return
      setNodes((prev) => prev.map((item) => (item.id === node.id ? { ...item, x, y } : item)))
    }

    const onUp = () => {
      const drag = dragRef.current
      if (!drag) return
      dragRef.current = null
      if (drag.moved) return
      const node = nodesRef.current.find((item) => item.id === drag.id)
      if (!node || node.type !== 'INPUT') return
      const next = node.value ^ 1
      setNodes((prev) => prev.map((item) => (item.id === node.id ? { ...item, value: next } : item)))
      setMessage({ text: `المدخل ${inputLabel(nodesRef.current, node)} بقى ${next}.` })
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  function addNode(type, x, y) {
    if (!showExample) {
      setPaletteHint(true)
      return
    }
    const spec = TYPES[type]
    if (!spec) return
    const board = boardRef.current
    const pos = clampNodePosition(
      type,
      x,
      y,
      board?.clientWidth ?? BOARD_W,
      board?.clientHeight ?? BOARD_H,
    )
    const id = ++uidRef.current
    setNodes((prev) => [
      ...prev,
      { id, type, x: pos.x, y: pos.y, value: 0, ins: Array(spec.n).fill(null) },
    ])
    setSelected(id)
    setEdited(true)
    setMessage({ text: `اتضاف ${spec.name}. اسحبه لأي مكان، ووصّله بالمكونات اللي حواليه.` })
  }

  function handleNodePointerDown(event, node) {
    if (!boardRef.current) return
    event.preventDefault()
    const rect = boardRef.current.getBoundingClientRect()
    dragRef.current = {
      id: node.id,
      ox: event.clientX - rect.left - node.x,
      oy: event.clientY - rect.top - node.y,
      sx: event.clientX,
      sy: event.clientY,
      moved: false,
    }
    setSelected(node.id)
  }

  function handleEmptyPointerDown() {
    if (pending != null) setMessage({ text: 'ألغيت توصيل السلك.' })
    setPending(null)
    setSelected(null)
  }

  function handleOutputPort(id) {
    if (pending === id) {
      setPending(null)
      setMessage({ text: 'ألغيت توصيل السلك.' })
      return
    }
    setPending(id)
    setMessage({ text: 'اختار مدخل عشان توصّل السلك بيه.' })
  }

  function handleInputPort(id, index) {
    if (pending != null) {
      if (dependsOn(nodes, pending, id)) {
        setMessage({ text: 'ما ينفعش توصّل ده، لأنه هيعمل حلقة مغلقة.', kind: 'warn' })
      } else {
        const source = pending
        setNodes((prev) =>
          prev.map((node) => {
            if (node.id !== id) return node
            const ins = node.ins.slice()
            ins[index] = source
            return { ...node, ins }
          }),
        )
        setEdited(true)
        setMessage({ text: 'تم التوصيل.' })
      }
      setPending(null)
      return
    }

    const node = nodes.find((item) => item.id === id)
    if (node?.ins[index] != null) {
      setNodes((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item
          const ins = item.ins.slice()
          ins[index] = null
          return { ...item, ins }
        }),
      )
      setEdited(true)
      setMessage({ text: 'اتفصل السلك.' })
      return
    }

    setMessage({ text: 'اضغط على مخرج الأول، وبعدين على المدخل.' })
  }

  function removeSelected() {
    if (selected == null) return
    const gone = nodes.find((node) => node.id === selected)
    if (!gone) return
    setNodes((prev) =>
      prev
        .filter((node) => node.id !== selected)
        .map((node) => ({
          ...node,
          ins: node.ins.map((src) => (src === selected ? null : src)),
        })),
    )
    if (pending === selected) setPending(null)
    setSelected(null)
    setHover(null)
    setEdited(true)
    setMessage({ text: `اتحذف ${TYPES[gone.type].name} وكل أسلاكه.` })
  }

  function revealExample(id) {
    const spec = exampleById(id)
    if (!spec) return
    setPaletteHint(false)
    if (activeId && activeId !== id) {
      boardsRef.current[activeId] = {
        nodes: cloneNodes(nodes),
        nextId: uidRef.current,
        edited,
      }
    }
    const saved = id === activeId ? { nodes, nextId: uidRef.current, edited } : boardsRef.current[id]
    if (saved?.nodes?.length) {
      uidRef.current = saved.nextId
      setNodes(cloneNodes(saved.nodes))
      setEdited(Boolean(saved.edited))
      setMessage({
        text: saved.edited
          ? 'دي الدائرة بعد تعديلك. «رجّع المثال الأصلي» يرجّع المثال ده بس.'
          : spec.openMessage,
      })
    } else {
      const next = createExample(id)
      uidRef.current = next.nextId
      setNodes(next.nodes)
      setEdited(false)
      setMessage({ text: spec.openMessage })
    }
    setSelected(null)
    setPending(null)
    setHover(null)
    setActiveId(id)
    setShowExample(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function backToLesson() {
    const id = activeId
    setShowExample(false)
    setPaletteHint(false)
    window.setTimeout(() => {
      document.getElementById(`example-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
  }

  function loadExample() {
    if (!activeId) return
    const spec = exampleById(activeId)
    const next = createExample(activeId)
    uidRef.current = next.nextId
    setNodes(next.nodes)
    setSelected(null)
    setPending(null)
    setHover(null)
    setEdited(false)
    setTitleOverrides((prev) => {
      if (prev[activeId] == null) return prev
      const nextOverrides = { ...prev }
      delete nextOverrides[activeId]
      return nextOverrides
    })
    setMessage({ text: spec.openMessage })
  }

  function clearBoard() {
    setNodes([])
    setSelected(null)
    setPending(null)
    setHover(null)
    setEdited(true)
    setMessage({ text: 'اللوحة اتمسحت. اسحب أو اضغط على أي مكون عشان تبدأ.' })
  }

  let tooltip = null
  if (hover?.kind === 'type') {
    tooltip = <GateDetails type={hover.type} />
  } else if (hover?.kind === 'node') {
    const node = nodes.find((item) => item.id === hover.id)
    if (node) {
      tooltip = (
        <GateDetails type={node.type}>
          <LiveLine node={node} value={cache.get(node.id) ?? 0} />
        </GateDetails>
      )
    }
  } else if (hover?.kind === 'wire') {
    tooltip = (
      <>
        <div className="tt-title">سلك</div>
        <p>بينقل الإشارة من مخرج لمدخل. لونه أخضر لو الإشارة 1، وأزرق لو 0.</p>
        <p className="live">
          القيمة الحالية: <b>{hover.value}</b>
        </p>
      </>
    )
  }

  return (
    <div
      ref={appRef}
      className={`app${exampleOpen && lessonId === 'gates' ? '' : ' reading'}${isFullscreen ? ' is-fullscreen' : ''}`}
    >
      <div className="left-rail">
        <LessonNav activeId={lessonId} onSelect={selectLesson} boardOpen={exampleOpen} />
        {lessonId === 'gates' ? (
          <Palette
            locked={!showExample}
            hint={paletteHint}
            onAdd={(type) => {
              const offset = nodes.length
              addNode(type, 300 + (offset % 4) * 24, 40 + (offset % 6) * 40)
            }}
            onHoverType={(type) => setHover({ kind: 'type', type })}
            onLeave={() => setHover(null)}
          />
        ) : (
          <aside className="card side-tips">
            <h3>نصيحة سريعة</h3>
            <p className="muted small">جرّب الأداة التفاعلية في منتصف الدرس: حوّل رقم وشوف التفكيك الموضعي وخطوات القسمة.</p>
            <button type="button" onClick={() => document.getElementById('converter')?.scrollIntoView({ behavior: 'smooth' })}>
              روح للمحوّل
            </button>
          </aside>
        )}
      </div>

      <main>
        <header>
          <div className="crumbs">
            الدروس ‹ {activeLesson.title}
            {exampleOpen && activeExample ? (
              <>
                {' '}
                ‹ <b>{headingTitle || activeExample.title}</b>
              </>
            ) : (
              <>
                {' '}
                ‹ <b>الشرح</b>
              </>
            )}
          </div>
          <h1 className="heading-title">
            <input
              className="heading-title-input"
              type="text"
              value={headingTitle}
              onChange={(event) => handleHeadingChange(event.target.value)}
              aria-label={gatesBoardOpen ? 'معادلة الدائرة' : 'عنوان الصفحة'}
              dir={gatesBoardOpen ? 'ltr' : 'auto'}
              spellCheck={false}
            />
          </h1>
          {gatesBoardOpen ? (
            <p className="muted">عدّل مثال «{activeExample?.kicker}» براحتك. ووقّف بالماوس على أي مكون عشان تعرف وظيفته.</p>
          ) : numberingLabOpen ? (
            <p className="muted">
              {activeNumberingExample?.kind === 'concepts'
                ? 'جرّب القواعد الأربع، وبعدين جاوب الأسئلة.'
                : activeNumberingExample?.kind === 'summary'
                  ? 'راجع الطرق، جرّب تجميع البتات، وبعدين جاوب.'
                  : activeNumberingExample?.kind === 'practice-hub'
                  ? 'اختَر تمرين من الملف وامشي الخطوات.'
                  : activeNumberingExample?.kind === 'arithmetic-hub'
                    ? 'اختَر عملية، وعدّل الأرقام، وبعدين أكّد الناتج.'
                    : activeNumberingExample?.kind === 'positional-hub'
                      ? 'اختَر قاعدة، وفكّك الأوزان خانة خانة.'
                      : 'امشي الخطوات واحدة واحدة، وبعدين أكّد الناتج بنفسك.'}
            </p>
          ) : (
            <p className="muted">{activeLesson.blurb}</p>
          )}
          <div className="supervision">
            <button
              type="button"
              className="supervision-photo-btn"
              onClick={() => setPhotoOpen(true)}
              aria-label="تكبير صورة Dr. Eng. Ahmed S. Salama"
            >
              <img
                className="supervision-photo"
                src={drAhmedSalama}
                alt="Dr. Eng. Ahmed S. Salama"
                width={112}
                height={112}
              />
            </button>
            <div className="supervision-meta">
              <span className="supervision-label">تحت إشراف</span>
              <a
                href="https://www.linkedin.com/in/dr-eng-ahmed-s-salama-90a68186/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Dr. Eng. Ahmed S. Salama
              </a>
            </div>
          </div>
          {photoOpen && (
            <div
              className="photo-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="صورة Dr. Eng. Ahmed S. Salama"
              onClick={() => setPhotoOpen(false)}
            >
              <button
                type="button"
                className="photo-lightbox-close"
                onClick={() => setPhotoOpen(false)}
                aria-label="إغلاق"
              >
                ×
              </button>
              <img
                className="photo-lightbox-img"
                src={drAhmedSalama}
                alt="Dr. Eng. Ahmed S. Salama"
                onClick={(event) => event.stopPropagation()}
              />
            </div>
          )}
          {gatesBoardOpen ? (
            <div className="actions">
              <button type="button" onClick={backToLesson}>
                ارجع للشرح
              </button>
              <button type="button" onClick={loadExample}>
                رجّع المثال الأصلي
              </button>
              <button type="button" className="ghost" onClick={clearBoard}>
                امسح اللوحة
              </button>
              <button
                type="button"
                className="ghost"
                onClick={toggleFullscreen}
                aria-pressed={isFullscreen}
              >
                {isFullscreen ? 'إغلاق الشاشة الكاملة' : 'شاشة كاملة'}
              </button>
            </div>
          ) : numberingLabOpen ? (
            <div className="actions">
              <button type="button" onClick={backToLesson}>
                ارجع للشرح
              </button>
              <button
                type="button"
                className="ghost"
                onClick={toggleFullscreen}
                aria-pressed={isFullscreen}
              >
                {isFullscreen ? 'إغلاق الشاشة الكاملة' : 'شاشة كاملة'}
              </button>
            </div>
          ) : null}
        </header>

        {gatesBoardOpen ? (
          <>
            <Board
              boardRef={boardRef}
              nodes={nodes}
              cache={cache}
              selected={selected}
              pending={pending}
              onPointerDownNode={handleNodePointerDown}
              onEmptyPointerDown={handleEmptyPointerDown}
              onOutputPort={handleOutputPort}
              onInputPort={handleInputPort}
              onHoverNode={(id, event) => {
                rememberPointer(mouseRef, event)
                setHover({ kind: 'node', id })
              }}
              onHoverWire={(value, event) => {
                rememberPointer(mouseRef, event)
                setHover({ kind: 'wire', value })
              }}
              onLeaveHover={() => setHover(null)}
              onDropType={addNode}
            />
            <div className={`card msg${message.kind ? ` ${message.kind}` : ''}`}>{message.text}</div>
          </>
        ) : numberingLabOpen ? (
          <NumberingWorkbench example={activeExample} />
        ) : lessonId === 'numbering' ? (
          <NumberingLesson onShow={revealNumberingExample} titleOverrides={titleOverrides} />
        ) : (
          <Lesson
            onShow={revealExample}
            hint={paletteHint}
            titleOverrides={titleOverrides}
            editedIds={Object.fromEntries(
              EXAMPLES.map((example) => [
                example.id,
                example.id === activeId
                  ? edited && nodes.length > 0
                  : Boolean(boardsRef.current[example.id]?.edited && boardsRef.current[example.id]?.nodes.length),
              ]),
            )}
          />
        )}
      </main>

      <Sidebar
        mode={lessonId}
        nodes={nodes}
        cache={cache}
        edited={edited}
        lessonMode={!exampleOpen}
        example={activeExample}
        awaiting={lessonId === 'gates' ? !gatesBoardOpen || !nodes.length : false}
        selectedId={selected}
        onDelete={removeSelected}
        numberingExample={numberingLabOpen ? activeExample : null}
      />
      <Tooltip mouseRef={mouseRef}>{tooltip}</Tooltip>
    </div>
  )
}
