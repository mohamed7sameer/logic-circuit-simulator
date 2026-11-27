import { useMemo, useState } from 'react'
import Quiz from './Quiz'
import { NUMBERING_QUIZ } from '../content/quizzes'
import { NUMBERING_EXAMPLES } from '../numberingExamples'

const DIGITS = '0123456789ABCDEF'

function parseIntSafe(raw, base) {
  const cleaned = String(raw).trim().toUpperCase().replace(/[\s,]/g, '')
  if (!cleaned) return { ok: false, error: 'اكتب رقم.' }
  const valid = new Set(DIGITS.slice(0, base).split(''))
  for (const ch of cleaned) {
    if (!valid.has(ch)) {
      return { ok: false, error: `الرقم فيه خانة مش مسموحة في القاعدة ${base}.` }
    }
  }
  const value = Number.parseInt(cleaned, base)
  if (!Number.isFinite(value) || value < 0) return { ok: false, error: 'الرقم مش صالح.' }
  if (value > 0xfffff) return { ok: false, error: 'خلّي الرقم أقل من مليون تقريبًا عشان الشرح يبقى واضح.' }
  return { ok: true, value, cleaned }
}

function toBase(value, base) {
  return value.toString(base).toUpperCase()
}

function positionalBreakdown(digits, base) {
  const chars = digits.toUpperCase().split('')
  return chars.map((ch, index) => {
    const power = chars.length - 1 - index
    const digit = Number.parseInt(ch, base)
    const place = base ** power
    return { ch, digit, power, place, product: digit * place }
  })
}

function divisionSteps(value, base) {
  const steps = []
  let n = value
  if (n === 0) return [{ quotient: 0, remainder: 0, note: 'الصفر نفسه في أي قاعدة.' }]
  while (n > 0) {
    const remainder = n % base
    const quotient = Math.floor(n / base)
    steps.push({
      before: n,
      quotient,
      remainder,
      remLabel: DIGITS[remainder],
    })
    n = quotient
  }
  return steps
}

function Converter() {
  const [fromBase, setFromBase] = useState(10)
  const [input, setInput] = useState('42')
  const [toStepsBase, setToStepsBase] = useState(2)

  const parsed = useMemo(() => parseIntSafe(input, fromBase), [input, fromBase])
  const value = parsed.ok ? parsed.value : null

  const breakdown = useMemo(() => {
    if (!parsed.ok) return []
    return positionalBreakdown(parsed.cleaned, fromBase)
  }, [parsed, fromBase])

  const steps = useMemo(() => {
    if (value == null || fromBase !== 10) return []
    return divisionSteps(value, toStepsBase)
  }, [value, fromBase, toStepsBase])

  return (
    <section className="example-lesson" id="converter">
      <div className="example-kicker">أداة تفاعلية</div>
      <h2 className="example-title">حوّل الرقم وشوف الخطوات</h2>
      <p>اختار القاعدة، اكتب الرقم، وهتشوف القيمة العشرية والتحويلات والشرح الموضعي.</p>

      <div className="convert-controls">
        <label className="field">
          <span>القاعدة</span>
          <select value={fromBase} onChange={(event) => setFromBase(Number(event.target.value))}>
            <option value={10}>عشري (10)</option>
            <option value={2}>ثنائي (2)</option>
            <option value={8}>ثماني (8)</option>
            <option value={16}>سداسي عشر (16)</option>
          </select>
        </label>
        <label className="field grow">
          <span>الرقم</span>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
            dir="ltr"
            placeholder={fromBase === 16 ? 'مثل 1F67' : fromBase === 2 ? 'مثل 101010' : 'مثل 42'}
          />
        </label>
      </div>

      {!parsed.ok ? <p className="hint">{parsed.error}</p> : null}

      {value != null ? (
        <>
          <div className="result-grid">
            <div className="result-card">
              <span className="muted small">عشري</span>
              <b dir="ltr">{toBase(value, 10)}₁₀</b>
            </div>
            <div className="result-card">
              <span className="muted small">ثنائي</span>
              <b dir="ltr">{toBase(value, 2)}₂</b>
            </div>
            <div className="result-card">
              <span className="muted small">ثماني</span>
              <b dir="ltr">{toBase(value, 8)}₈</b>
            </div>
            <div className="result-card">
              <span className="muted small">سداسي</span>
              <b dir="ltr">{toBase(value, 16)}₁₆</b>
            </div>
          </div>

          <h3>التفكيك الموضعي</h3>
          <p className="small muted">كل خانة بتتعرب في وزن مكانها: رقم × قاعدة^الأس.</p>
          <table>
            <thead>
              <tr>
                <th>خانة</th>
                <th>قيمة</th>
                <th>الوزن</th>
                <th>الناتج</th>
              </tr>
            </thead>
            <tbody>
              {breakdown.map((row) => (
                <tr key={`${row.ch}-${row.power}`}>
                  <td dir="ltr">{row.ch}</td>
                  <td>{row.digit}</td>
                  <td dir="ltr">
                    {fromBase}^{row.power} = {row.place}
                  </td>
                  <td>{row.product}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            المجموع = <b dir="ltr">{value}</b> بالعشري.
          </p>

          {fromBase === 10 ? (
            <>
              <h3>من عشري لقاعدة تانية بالقسمة المتكررة</h3>
              <p className="small muted">
                اقسم على القاعدة، خُد الباقي، كرّر لحد الصفر. الباقي من تحت لفوق هو الناتج. مثال الملف: 42→ثنائي، و 8039→سداسي (1F67).
              </p>
              <div className="convert-controls">
                <label className="field">
                  <span>حوّل إلى</span>
                  <select value={toStepsBase} onChange={(event) => setToStepsBase(Number(event.target.value))}>
                    <option value={2}>ثنائي (÷2)</option>
                    <option value={8}>ثماني (÷8)</option>
                    <option value={16}>سداسي (÷16)</option>
                  </select>
                </label>
              </div>
              <div className="div-steps" dir="ltr">
                <div className="div-steps-head">
                  <span>القسمة</span>
                  <span>الناتج</span>
                  <span>الباقي</span>
                  <span>ملاحظة</span>
                </div>
                {steps.map((step, index) => {
                  const isFirst = index === 0
                  const isLast = index === steps.length - 1
                  let note = ''
                  if (isFirst && isLast) note = 'LSB / MSB'
                  else if (isFirst) note = 'LSB'
                  else if (isLast) note = 'MSB'
                  return (
                    <div key={`${step.before}-${index}`} className="div-steps-row">
                      <span className="mono">
                        {step.before} ÷ {toStepsBase}
                      </span>
                      <span className="mono">{step.quotient}</span>
                      <span className="mono rem">{step.remLabel}</span>
                      <span className="note">{note}</span>
                    </div>
                  )
                })}
              </div>
              <div className="formula">
                ({value})₁₀ = ({toBase(value, toStepsBase)})
                {toStepsBase === 2 ? '₂' : toStepsBase === 8 ? '₈' : '₁₆'}
              </div>
            </>
          ) : null}
        </>
      ) : null}
    </section>
  )
}

function PlaceValueFigure({ onShow }) {
  const decimal = [
    { power: '10³', weight: '1000', digit: '7', product: '7000' },
    { power: '10²', weight: '100', digit: '2', product: '200' },
    { power: '10¹', weight: '10', digit: '1', product: '10' },
    { power: '10⁰', weight: '1', digit: '6', product: '6' },
  ]
  const binary = [
    { power: '2³', weight: '8', digit: '1', product: '8' },
    { power: '2²', weight: '4', digit: '0', product: '0' },
    { power: '2¹', weight: '2', digit: '0', product: '0' },
    { power: '2⁰', weight: '1', digit: '1', product: '1' },
  ]

  return (
    <section className="example-lesson" id="example-n-figure">
      <div className="example-kicker">شكل من الملف · 1-11</div>
      <h2 className="example-title">Figure: عشري وثنائي جنب بعض</h2>
      <p className="muted small">كل خانة = رقم × وزن القاعدة المرفوعة لأس مكانها.</p>

      <div className="place-fig">
        <h3>عشري: 7216</h3>
        <p className="small muted">كل وزن = 10 مرفوعة للأس المناسب.</p>
        <div className="place-grid" dir="ltr">
          {decimal.map((cell) => (
            <div key={cell.power} className="place-cell">
              <span className="pwr">{cell.power}</span>
              <span className="wgt">{cell.weight}</span>
              <span className="dig">{cell.digit}</span>
              <span className="prd">{cell.digit}×{cell.weight}={cell.product}</span>
            </div>
          ))}
        </div>
        <div className="formula">7×1000 + 2×100 + 1×10 + 6×1 = 7216₁₀</div>
      </div>

      <div className="place-fig">
        <h3>ثنائي: 1001₂</h3>
        <p className="small muted">كل وزن = 2 مرفوعة للأس المناسب.</p>
        <div className="place-grid" dir="ltr">
          {binary.map((cell) => (
            <div key={cell.power} className="place-cell bin">
              <span className="pwr">{cell.power}</span>
              <span className="wgt">{cell.weight}</span>
              <span className="dig">{cell.digit}</span>
              <span className="prd">{cell.digit}×{cell.weight}={cell.product}</span>
            </div>
          ))}
        </div>
        <div className="formula">1×8 + 0×4 + 0×2 + 1×1 = 9₁₀</div>
      </div>

      <div className="lesson-cta">
        <button type="button" className="primary big" onClick={() => onShow('n-figure')}>
          أظهر المثال
        </button>
      </div>
    </section>
  )
}

function MoreExamples79({ onShow }) {
  const binarySteps = [
    [79, 39, 1],
    [39, 19, 1],
    [19, 9, 1],
    [9, 4, 1],
    [4, 2, 0],
    [2, 1, 0],
    [1, 0, 1],
  ]
  const hexSteps = [
    [79, 4, 'F (15)'],
    [4, 0, '4'],
  ]

  return (
    <section className="example-lesson" id="example-n-79-both">
      <div className="example-kicker">More Examples · 1-14</div>
      <h2 className="example-title">طريقة الباقي: 79 → ثنائي وسداسي</h2>
      <p>اقسم، خُد الباقي، كرّر لحد الناتج 0، وبعدين اجمع الباقي من تحت لفوق.</p>
      <div className="split-tables">
        <div className="arith-card">
          <h3>Binary · ÷2</h3>
          <div className="div-steps" dir="ltr">
            <div className="div-steps-head">
              <span>القسمة</span>
              <span>الناتج</span>
              <span>الباقي</span>
              <span></span>
            </div>
            {binarySteps.map(([before, quot, rem], index) => (
              <div key={before} className="div-steps-row">
                <span className="mono">
                  {before} ÷ 2
                </span>
                <span className="mono">{quot}</span>
                <span className="mono rem">{rem}</span>
                <span className="note">{index === binarySteps.length - 1 ? 'Stop' : ''}</span>
              </div>
            ))}
          </div>
          <div className="formula">(79)₁₀ = (1001111)₂</div>
        </div>
        <div className="arith-card">
          <h3>Hexadecimal · ÷16</h3>
          <div className="div-steps" dir="ltr">
            <div className="div-steps-head">
              <span>القسمة</span>
              <span>الناتج</span>
              <span>الباقي</span>
              <span></span>
            </div>
            {hexSteps.map(([before, quot, rem], index) => (
              <div key={before} className="div-steps-row">
                <span className="mono">
                  {before} ÷ 16
                </span>
                <span className="mono">{quot}</span>
                <span className="mono rem">{rem}</span>
                <span className="note">{index === hexSteps.length - 1 ? 'Stop' : ''}</span>
              </div>
            ))}
          </div>
          <div className="formula">(79)₁₀ = (4F)₁₆</div>
        </div>
      </div>
      <div className="lesson-cta">
        <button type="button" className="primary big" onClick={() => onShow('n-79-both')}>
          أظهر المثال
        </button>
      </div>
    </section>
  )
}

function ArithmeticDemo({ onShow }) {
  const binary = [
    {
      title: 'جمع ثنائي (1)',
      lines: ['  10110', '+ 10111', '-------', ' 101101'],
      note: '1+1 = 10₂ → اكتب 0 ورحّل 1.',
    },
    {
      title: 'جمع ثنائي (2)',
      lines: [' 101011', '+  11001', '-------', '1000100'],
      note: 'مثال تاني من الملف مع الـ carries.',
    },
    {
      title: 'طرح ثنائي (1)',
      lines: [' 1110101', '-1001010', '--------', '  101011'],
      note: 'لو مفيش كفاية، استعر من الخانة اللي على الشمال.',
    },
    {
      title: 'طرح ثنائي (2)',
      lines: [' 100101', '- 011011', '-------', ' 001010'],
      note: 'مثال تاني من الملف مع الـ borrows.',
    },
    {
      title: 'ضرب ثنائي (1)',
      lines: ['   10110', '×   1101', '--------', '100011110'],
      note: 'زي العشري: اضرب صف صف وبعدين اجمع.',
    },
    {
      title: 'ضرب ثنائي (2)',
      lines: ['    11010', '×    1010', '---------', '100000100'],
      note: 'مثال الملف التاني: 11010₂ × 1010₂ = 100000100₂.',
    },
  ]

  const octal = [
    {
      title: 'جمع ثماني',
      lines: ['  5471', '+ 3754', '------', ' 11445'],
      note: 'لو المجموع ≥ 8، اطرح 8 ورحّل 1. مثال من الملف.',
    },
    {
      title: 'طرح ثماني',
      lines: ['  7451', '- 5643', '------', '  1606'],
      note: 'الاستعارة من الخانة اللي على الشمال تزيد 8.',
    },
  ]

  const hex = [
    {
      title: 'جمع سداسي',
      lines: ['  5BA9', '+  D058', '------', ' 12C01'],
      note: 'A=10 … F=15. لو المجموع ≥ 16 رحّل 1.',
    },
    {
      title: 'طرح سداسي',
      lines: ['  A5B9', '-  580D', '------', '  4DAC'],
      note: 'الاستعارة بتزوّد الخانة بـ 16.',
    },
  ]

  return (
    <>
      <section className="example-lesson" id="example-n-arith">
        <div className="example-kicker">حساب ثنائي</div>
        <h2 className="example-title">جمع وطرح وضرب</h2>
        <p>العمليات الحسابية في الثنائي نفس فكرة العشري، بس الأرقام 0 و 1 بس.</p>
        <div className="arith-grid two">
          {binary.map((row) => (
            <div key={row.title} className="arith-card">
              <h3>{row.title}</h3>
              <pre className="arith-pre" dir="ltr">
                {row.lines.join('\n')}
              </pre>
              <p className="small muted">{row.note}</p>
            </div>
          ))}
        </div>
        <div className="lesson-cta">
          <button type="button" className="primary big" onClick={() => onShow('n-arith')}>
            أظهر المثال
          </button>
        </div>
      </section>

      <section className="example-lesson" id="example-n-arith-bases">
        <div className="example-kicker">ثماني وسداسي</div>
        <h2 className="example-title">نفس الفكرة… بقاعدة تانية</h2>
        <p>الجمع والطرح في Octal و Hex زي العشري، بس الترحيل عند 8 أو 16 بدل 10.</p>
        <h3>Octal</h3>
        <div className="arith-grid two">
          {octal.map((row) => (
            <div key={row.title} className="arith-card">
              <h3>{row.title}</h3>
              <pre className="arith-pre" dir="ltr">
                {row.lines.join('\n')}
              </pre>
              <p className="small muted">{row.note}</p>
            </div>
          ))}
        </div>
        <h3>Hexadecimal</h3>
        <div className="arith-grid two">
          {hex.map((row) => (
            <div key={row.title} className="arith-card">
              <h3>{row.title}</h3>
              <pre className="arith-pre" dir="ltr">
                {row.lines.join('\n')}
              </pre>
              <p className="small muted">{row.note}</p>
            </div>
          ))}
        </div>
        <div className="lesson-cta">
          <button type="button" className="primary big" onClick={() => onShow('n-arith')}>
            أظهر المثال
          </button>
        </div>
      </section>
    </>
  )
}

function ExamplesList({ onShow, titleOverrides = {} }) {
  return (
    <>
      <section className="lesson-block">
        <h2>أمثلة تفاعلية لأنظمة العد</h2>
        <p>
          كل مثال له مساحة تدريب: خطوات تظهر واحدة واحدة، وبعدين تقدر تتأكد من الناتج بنفسك. اضغط{' '}
          <b>أظهر المثال</b>.
        </p>
      </section>
      {NUMBERING_EXAMPLES.filter((example) => !example.sectionOnly).map((example) => {
        const title = titleOverrides[example.id] ?? example.title
        return (
          <section key={example.id} className="example-lesson" id={`example-${example.id}`}>
            <div className="example-kicker">{example.kicker}</div>
            <h2 className="example-title">{title}</h2>
            <p>{example.lead}</p>
            <div className="formula">{example.summary}</div>
            <p className="small muted">{example.tip}</p>
            <div className="lesson-cta">
              <button type="button" className="primary big" onClick={() => onShow(example.id)}>
                أظهر المثال
              </button>
            </div>
          </section>
        )
      })}
    </>
  )
}

export default function NumberingLesson({ onShow, titleOverrides = {} }) {
  return (
    <article className="lesson">
      <section className="lesson-block">
        <h2>أهداف الدرس</h2>
        <ul className="symbol-list">
          <li>تتعرّف على أنواع أنظمة العد المختلفة.</li>
          <li>تحوّل بين الثنائي والعشري وتعمل عمليات حسابية على الثنائي.</li>
        </ul>
      </section>

      <ExamplesList onShow={onShow} titleOverrides={titleOverrides} />

      <section className="lesson-block">
        <h2>ليه الكمبيوتر بيستخدم الثنائي؟</h2>
        <p>
          التصاميم القديمة زي Mark I و ENIAC كانت عشرية. جون فون نيومان اقترح معالجة البيانات بالثنائي سنة 1945،
          عشان التصميم يبقى أبسط: مفتاح On/Off ↔ True/False ↔ Yes/No ↔ 1/0، وده بيتوافق مع المنطق البولياني.
          الثنائي بيستخدم للتعليمات وللبيانات معًا.
        </p>
      </section>

      <section className="example-lesson" id="example-n-concepts">
        <div className="example-kicker">مفاهيم أساسية</div>
        <h2 className="example-title">Digit · Bit · Base</h2>
        <ul className="symbol-list">
          <li>
            <b>Digit</b> من اللاتينية بمعنى «صباع» — رمز رقمي في النظام.
          </li>
          <li>
            <b>Bit</b> اختصار Binary digit — أصغر وحدة: 0 أو 1.
          </li>
          <li>
            <b>Base (القاعدة)</b> عدد الرموز المختلفة بما فيها الصفر.
          </li>
        </ul>
        <div className="gate-grid bases-grid">
          <div className="gate-card">
            <h3>عشري · 10</h3>
            <p>0–9. أصل العد على الصوابع.</p>
          </div>
          <div className="gate-card">
            <h3>ثنائي · 2</h3>
            <p>0 و 1. لغة الآلة والمنطق.</p>
          </div>
          <div className="gate-card">
            <h3>ثماني · 8</h3>
            <p>0–7. اختصار مريح لمجموعات من 3 بتات.</p>
          </div>
          <div className="gate-card">
            <h3>سداسي · 16</h3>
            <p>0–9 ثم A–F. شائع في العناوين والأخطاء والشبكات.</p>
          </div>
        </div>
        <p className="small muted">أمثلة: 10₁₀ = A₁₆ ، و 11₁₀ = B₁₆. Base 10: 0–9 · Base 8: 0–7 · Base 2: 0–1 · Base 16: 0–F.</p>
        <div className="lesson-cta">
          <button type="button" className="primary big" onClick={() => onShow('n-concepts')}>
            أظهر المثال
          </button>
        </div>
      </section>

      <section className="example-lesson">
        <div className="example-kicker">ليه السداسي؟</div>
        <h2 className="example-title">Why Hexadecimal؟</h2>
        <p>
          أنظمة التشغيل الحديثة والشبكات بتعرض بيانات استكشاف الأخطاء (troubleshooting) بصيغة Hex كتير، لأنها اختصار
          مريح: كل خانة Hex = 4 بتات ثنائية.
        </p>
      </section>

      <section className="example-lesson" id="example-n-place">
        <div className="example-kicker">التنوين الموضعي</div>
        <h2 className="example-title">قيمة الرقم = مجموع (خانة × وزن)</h2>
        <p>
          في أي قاعدة، كل خانة ليها وزن = القاعدة مرفوعة لأس موقعها. مثال عشري: (527)₁₀ = 5×100 + 2×10 + 7×1.
        </p>
        <div className="formula">(1101 0110)₂ = 128+64+16+4+2 = 214₁₀</div>
        <p className="small">
          ثماني: (624)₈ = 6×64 + 2×8 + 4 = 404₁₀. سداسي: (6704)₁₆ = 6×4096 + 7×256 + 0×16 + 4 = 26372₁₀.
        </p>
        <div className="lesson-cta">
          <button type="button" className="primary big" onClick={() => onShow('n-place')}>
            أظهر المثال
          </button>
        </div>
      </section>

      <PlaceValueFigure onShow={onShow} />
      <Converter />
      <MoreExamples79 onShow={onShow} />

      <section className="example-lesson" id="example-n-summary">
        <div className="example-kicker">ملخص التحويل</div>
        <h2 className="example-title">Summary of Conversions</h2>
        <ul className="symbol-list">
          <li>
            <b>أي قاعدة ← عشري:</b> فكّك بالتنوين الموضعي (خانة × قاعدة^الأس) واجمع.
          </li>
          <li>
            <b>عشري ← أي قاعدة:</b> اقسم على القاعدة وخُد الباقي من تحت لفوق (LSB→MSB).
          </li>
          <li>
            <b>ثنائي ↔ ثماني:</b> جمّع/فكّك كل 3 بتات.
          </li>
          <li>
            <b>ثنائي ↔ سداسي:</b> جمّع/فكّك كل 4 بتات.
          </li>
        </ul>
        <p className="small muted">مثال الملف: (8039)₁₀ = (1F67)₁₆ — جرّبه في المحوّل بالقسمة على 16.</p>
        <div className="lesson-cta">
          <button type="button" className="primary big" onClick={() => onShow('n-summary')}>
            أظهر المثال
          </button>
        </div>
      </section>

      <ArithmeticDemo onShow={onShow} />

      <section className="section-banner">
        <p className="section-banner-kicker">1-22</p>
        <h2>Let’s Review</h2>
        <p className="muted">راجع المفاهيم قبل التمارين والأسئلة.</p>
      </section>

      <section className="example-lesson">
        <div className="example-kicker">أسئلة مقالية</div>
        <h2 className="example-title">Essay Questions</h2>
        <div className="gate-grid bases-grid">
          <div className="gate-card">
            <h3>ليه الثنائي بدل العشري؟</h3>
            <p className="small">
              الثنائي بيبسّط تصميم الكمبيوتر لأنه بيرتبط مباشرة بمفاتيح On/Off (0 و 1) وبالمنطق البولياني، وأكفأ في
              معالجة التعليمات والبيانات.
            </p>
          </div>
          <div className="gate-card">
            <h3>قارن الأنظمة الأربعة</h3>
            <p className="small">
              عشري 0–9 (527₁₀) · ثنائي 0–1 (1011₂=11₁₀) · ثماني 0–7 (17₈=15₁₀) · سداسي 0–F (A₁₆=10₁₀).
            </p>
          </div>
        </div>
      </section>

      <section className="example-lesson" id="example-n-solved">
        <div className="example-kicker">تمارين محلولة</div>
        <h2 className="example-title">من أسئلة الملف</h2>
        <div className="split-tables">
          <div>
            <h3>تحويل</h3>
            <ul className="symbol-list">
              <li>
                <b dir="ltr">(101)₈ = (41)₁₆</b>
              </li>
              <li>
                <b dir="ltr">(10101101)₂ = (173)₁₀</b>
              </li>
              <li>
                <b dir="ltr">(756)₁₀ = (1364)₈</b>
              </li>
              <li>
                <b dir="ltr">(EFB34)₁₆ = (981812)₁₀</b>
              </li>
            </ul>
          </div>
          <div>
            <h3>عمليات</h3>
            <ul className="symbol-list">
              <li>
                <b dir="ltr">1011₂ + 1101₂ = 11000₂</b>
              </li>
              <li>
                <b dir="ltr">(733)₈ − (655)₈ = (56)₈</b>
              </li>
              <li>
                <b dir="ltr">(A213)₁₆ − (FEF)₁₆ = (111044)₈</b>
              </li>
            </ul>
            <p className="small muted">
              الأخيرة: اطرح في Hex الأول (A213−FEF = 9224₁₆)، وبعدين حوّل الناتج لثماني.
            </p>
          </div>
        </div>
        <p className="muted small">جرّب نفس الأرقام في المحوّل فوق وتأكد من الناتج بنفسك.</p>
        <div className="lesson-cta">
          <button type="button" className="primary big" onClick={() => onShow('n-solved')}>
            أظهر المثال
          </button>
        </div>
      </section>

      <Quiz title="مراجعة أنظمة العد" items={NUMBERING_QUIZ} />

      <section className="section-banner thank-you">
        <p className="section-banner-kicker">نهاية درس أنظمة العد</p>
        <h2>Thank You</h2>
        <p className="muted">كمّل على درس البوابات المنطقية من القائمة على الشمال.</p>
      </section>
    </article>
  )
}
