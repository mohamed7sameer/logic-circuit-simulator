import { useMemo } from 'react'
import { buildTruthTable } from '../logic'
import { Formula } from './BoolText'
import GateDetails, { LiveLine } from './GateDetails'

function TruthTable({ nodes }) {
  const table = useMemo(() => buildTruthTable(nodes), [nodes])

  if (table.kind === 'no-out') {
    return <p className="muted">أضف مكون OUT عشان يظهر جدول الصواب.</p>
  }
  if (table.kind === 'too-many') {
    return <p className="muted">الجدول بيعرض لحد 4 مدخلات بس.</p>
  }
  if (table.kind === 'constant') {
    return (
      <p>
        الدائرة مفيهاش مدخلات. الخرج ثابت = <b>{table.value}</b>
      </p>
    )
  }

  return (
    <table>
      <thead>
        <tr>
          {table.headers.map((header) => (
            <th key={header}>{header}</th>
          ))}
          <th>OUT</th>
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <tr key={row.bits.join('')} className={row.current ? 'cur' : undefined}>
            {row.bits.map((bit, index) => (
              <td key={index}>{bit}</td>
            ))}
            <td className="y">{row.out}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function NumberingSidebar({ numberingExample }) {
  return (
    <aside>
      {numberingExample ? (
        <section className="card side-card">
          <h3>المثال الحالي</h3>
          <div className="formula">{numberingExample.summary}</div>
          <p className="small">{numberingExample.tip}</p>
          <p className="muted small">{numberingExample.kicker}</p>
        </section>
      ) : null}
      <section className="card side-card">
        <h3>القواعد الأربع</h3>
        <ul className="side-list">
          <li>
            <b>10</b> عشري: 0–9
          </li>
          <li>
            <b>2</b> ثنائي: 0 و 1
          </li>
          <li>
            <b>8</b> ثماني: 0–7
          </li>
          <li>
            <b>16</b> سداسي: 0–F
          </li>
        </ul>
      </section>
      <section className="card side-card">
        <h3>تذكير سريع</h3>
        <p className="small">Bit = Binary digit. Base = عدد الرموز بما فيها الصفر.</p>
        <p className="small">Hex مفيد لأن كل خانة منه = 4 بتات.</p>
      </section>
      <section className="card">
        <h3>مسار الدرس</h3>
        <ol className="side-steps">
          <li>أمثلة تفاعلية</li>
          <li>ليه الثنائي؟</li>
          <li>القواعد والتنوين</li>
          <li>المحوّل التفاعلي</li>
          <li>الجمع والطرح</li>
          <li>أسئلة المراجعة</li>
        </ol>
      </section>
    </aside>
  )
}

export default function Sidebar({
  mode = 'gates',
  nodes,
  cache,
  edited,
  lessonMode,
  example,
  awaiting,
  selectedId,
  onDelete,
  numberingExample = null,
}) {
  if (mode === 'numbering') return <NumberingSidebar numberingExample={numberingExample} />

  const outputs = nodes.filter((node) => node.type === 'OUT')
  const current = outputs.length ? (cache.get(outputs[0].id) ?? 0) : null
  const selected = nodes.find((node) => node.id === selectedId) ?? null

  return (
    <aside>
      <section className="card side-card">
        <h3>الخرج</h3>
        <div>
          {awaiting ? (
            <p className="muted">افتح مثال عشان تشوف خرجه هنا.</p>
          ) : outputs.length ? (
            <>
              <div className={`sumval ${current ? 'on' : 'off'}`}>{current}</div>
              <div className="muted small">{example ? example.kicker : 'الخرج الحالي للدائرة'}</div>
            </>
          ) : (
            <p className="muted">أضف مكون OUT عشان تشوف الخرج.</p>
          )}
        </div>
      </section>

      <section className="card side-card">
        <h3>جدول الصواب</h3>
        {awaiting ? <p className="muted">كل مثال له جدوله لما تفتحه.</p> : <TruthTable nodes={nodes} />}
      </section>

      <section className="card side-card">
        <h3>شرح الدائرة</h3>
        {awaiting ? (
          <p className="muted">الشرح موجود مع كل مثال. افتح واحد عشان المعادلة تبان هنا.</p>
        ) : edited ? (
          <p>الدائرة اتعدلت، فجدول الصواب بيتحسب من تركيبها الحالي.</p>
        ) : (
          <>
            {example ? <Formula text={example.formula} /> : null}
            <p className="small">{example?.summary}</p>
            {lessonMode && example ? <p className="small">ده {example.kicker} بس. باقي الأمثلة ليها لوحاتها.</p> : null}
          </>
        )}
      </section>

      <section className="card side-card">
        <h3>المكون المحدد</h3>
        {selected ? (
          <>
            <GateDetails type={selected.type}>
              <LiveLine node={selected} value={cache.get(selected.id) ?? 0} />
            </GateDetails>
            <button type="button" className="danger" onClick={onDelete}>
              احذف المكون ده
            </button>
          </>
        ) : (
          <p className="muted small">اضغط على أي مكون عشان تشوف شرحه هنا.</p>
        )}
      </section>

      <section className="card">
        <h3>دليل الإشارات</h3>
        <div className="legend">
          <span className="dot hi" />
          <span>1 — HIGH (أخضر)</span>
        </div>
        <div className="legend">
          <span className="dot lo" />
          <span>0 — LOW (أزرق)</span>
        </div>
      </section>
    </aside>
  )
}
