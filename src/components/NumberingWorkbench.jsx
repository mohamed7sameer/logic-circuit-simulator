import { useEffect, useMemo, useState } from 'react'

const DIGITS = '0123456789ABCDEF'
const BASE_LABEL = { 2: 'ثنائي', 8: 'ثماني', 10: 'عشري', 16: 'سداسي' }
const BASE_SUB = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆' }

function divisionSteps(value, base) {
  const steps = []
  let n = value
  if (n === 0) return [{ before: 0, quotient: 0, remLabel: '0' }]
  while (n > 0) {
    const remainder = n % base
    const quotient = Math.floor(n / base)
    steps.push({ before: n, quotient, remLabel: DIGITS[remainder] })
    n = quotient
  }
  return steps
}

function positionalBreakdown(digits, base) {
  return digits
    .toUpperCase()
    .split('')
    .map((ch, index, arr) => {
      const power = arr.length - 1 - index
      const digit = Number.parseInt(ch, base)
      const place = base ** power
      return { ch, digit, power, place, product: digit * place }
    })
}

function normalizeRem(raw) {
  return String(raw).trim().toUpperCase()
}

function allowedDigitSet(base) {
  return DIGITS.slice(0, base)
}

function sanitizeDigits(raw, base) {
  const allowed = allowedDigitSet(base)
  return String(raw)
    .toUpperCase()
    .split('')
    .filter((ch) => allowed.includes(ch))
    .join('')
}

function isValidDigits(digits, base) {
  if (!digits) return false
  const allowed = allowedDigitSet(base)
  return [...digits].every((ch) => allowed.includes(ch))
}

function computeArithmeticAnswer(left, right, op, base) {
  if (!isValidDigits(left, base) || !isValidDigits(right, base)) return null
  const a = Number.parseInt(left, base)
  const b = Number.parseInt(right, base)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null
  const result = op === '+' ? a + b : a - b
  if (!Number.isFinite(result) || result < 0) return null
  return result.toString(base).toUpperCase()
}

function formulaInputWidth(value) {
  return `${Math.max(3, String(value || '').length)}ch`
}

function PracticeDivision({ initialValue, base, lead, tip }) {
  const [rawValue, setRawValue] = useState(String(initialValue))
  const parsed = Number.parseInt(rawValue, 10)
  const valueOk = Number.isFinite(parsed) && parsed >= 0 && parsed <= 0xfffff
  const value = valueOk ? parsed : null
  const answer = value == null ? '' : value.toString(base).toUpperCase()
  const steps = useMemo(() => (value == null ? [] : divisionSteps(value, base)), [value, base])
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState([])
  const [quot, setQuot] = useState('')
  const [rem, setRem] = useState('')
  const [feedback, setFeedback] = useState('')
  const [finalGuess, setFinalGuess] = useState('')
  const done = value != null && steps.length > 0 && solved.length >= steps.length
  const current = steps[index]
  const finalOk = finalGuess.trim().toUpperCase() === answer

  useEffect(() => {
    setRawValue(String(initialValue))
  }, [initialValue])

  useEffect(() => {
    setIndex(0)
    setSolved([])
    setQuot('')
    setRem('')
    setFeedback('')
    setFinalGuess('')
  }, [value, base])

  function checkStep() {
    if (!current) return
    const quotOk = Number(quot) === current.quotient
    const remOk = normalizeRem(rem) === current.remLabel
    if (!quotOk || !remOk) {
      setFeedback(
        !quotOk && !remOk
          ? 'الناتج والباقي مش صح. اقسم تاني.'
          : !quotOk
            ? 'الباقي تمام، بس الناتج (خارج القسمة) غلط.'
            : 'الناتج تمام، بس الباقي غلط.',
      )
      return
    }
    const nextSolved = [...solved, current]
    setSolved(nextSolved)
    setFeedback('صح ✓')
    setQuot('')
    setRem('')
    if (nextSolved.length < steps.length) {
      setIndex(nextSolved.length)
    }
  }

  function revealStep() {
    if (!current) return
    setQuot(String(current.quotient))
    setRem(current.remLabel)
    setFeedback('اتملّى الحل — راجعّه واضغط «تأكيد الخطوة».')
  }

  function reset() {
    setIndex(0)
    setSolved([])
    setQuot('')
    setRem('')
    setFeedback('')
    setFinalGuess('')
  }

  function restoreExample() {
    setRawValue(String(initialValue))
  }

  return (
    <div className="practice-block">
      {lead ? <p>{lead}</p> : null}
      {tip ? <p className="muted small">{tip}</p> : null}

      <div className="formula-edit" dir="ltr">
        <span>(</span>
        <input
          className="formula-input"
          dir="ltr"
          inputMode="numeric"
          style={{ width: formulaInputWidth(rawValue) }}
          value={rawValue}
          onChange={(event) => setRawValue(event.target.value.replace(/[^\d]/g, ''))}
          aria-label="الرقم العشري"
          title="عدّل الرقم وجرّب قيمة تانية"
        />
        <span>)₁₀ → (?){BASE_SUB[base]}</span>
      </div>
      <p className="muted small">تقدر تغيّر الرقم فوق وتتمرّن على أي قيمة. زرار «رجّع رقم المثال» يعيده للأصل.</p>
      {!valueOk ? <p className="hint">اكتب رقم عشري صحيح (0 فأكتر، وحد أقصى عملي ~ مليون).</p> : null}

      {valueOk && solved.length ? (
        <div className="div-steps" dir="ltr">
          <div className="div-steps-head">
            <span>القسمة</span>
            <span>الناتج</span>
            <span>الباقي</span>
            <span>ملاحظة</span>
          </div>
          {solved.map((step, stepIndex) => (
            <div key={`${step.before}-${stepIndex}`} className="div-steps-row">
              <span className="mono">
                {step.before} ÷ {base}
              </span>
              <span className="mono">{step.quotient}</span>
              <span className="mono rem">{step.remLabel}</span>
              <span className="note">
                {stepIndex === 0 ? 'LSB' : ''}
                {stepIndex === steps.length - 1 ? 'MSB' : ''}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {valueOk && !done && current ? (
        <div className="practice-card">
          <p className="practice-prompt">
            الخطوة {index + 1} من {steps.length}: اقسم <b dir="ltr">{current.before}</b> على{' '}
            <b dir="ltr">{base}</b> واكتب الناتج والباقي.
          </p>
          <div className="convert-controls">
            <label className="field">
              <span>الناتج (خارج القسمة)</span>
              <input
                dir="ltr"
                inputMode="numeric"
                value={quot}
                onChange={(event) => setQuot(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') checkStep()
                }}
                placeholder="?"
              />
            </label>
            <label className="field">
              <span>الباقي {base === 16 ? '(0–9 أو A–F)' : ''}</span>
              <input
                dir="ltr"
                value={rem}
                onChange={(event) => setRem(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') checkStep()
                }}
                placeholder="?"
              />
            </label>
          </div>
          <div className="actions">
            <button type="button" className="primary" onClick={checkStep}>
              تأكيد الخطوة
            </button>
            <button type="button" onClick={revealStep}>
              ساعدني (املأ الحل)
            </button>
            <button type="button" className="ghost" onClick={reset}>
              من الأول
            </button>
            <button type="button" className="ghost" onClick={restoreExample}>
              رجّع رقم المثال
            </button>
          </div>
          {feedback ? <p className={feedback.startsWith('صح') ? 'hint ok-hint' : 'hint'}>{feedback}</p> : null}
        </div>
      ) : null}

      {done ? (
        <div className="practice-card">
          <p>اجمع الباقي من تحت لفوق (MSB ← LSB) واكتب الناتج النهائي.</p>
          <p className="muted small" dir="ltr">
            البواقي بالترتيب من LSB: {solved.map((step) => step.remLabel).join(' , ')}
          </p>
          <label className="field grow">
            <span>الناتج النهائي</span>
            <input
              dir="ltr"
              value={finalGuess}
              onChange={(event) => setFinalGuess(event.target.value)}
              placeholder="اكتب الناتج"
            />
          </label>
          {finalGuess ? (
            <p className={finalOk ? 'hint ok-hint' : 'hint'}>
              {finalOk ? `صح ✓ (${value})₁₀ = (${answer})${BASE_SUB[base]}` : 'لسه مش مطابق — الباقي من تحت لفوق.'}
            </p>
          ) : null}
          <div className="actions">
            <button type="button" className="ghost" onClick={reset}>
              أعد التمرين
            </button>
            <button type="button" className="ghost" onClick={restoreExample}>
              رجّع رقم المثال
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function DivisionLab({ example }) {
  return (
    <div className="num-lab">
      <PracticeDivision
        initialValue={example.value}
        base={example.toBase}
        lead={example.lead}
        tip={example.tip}
      />
    </div>
  )
}

function DualLab({ example }) {
  const [tab, setTab] = useState(2)
  return (
    <div className="num-lab">
      <p>{example.lead}</p>
      <p className="muted small">{example.tip}</p>
      <div className="quiz-choices">
        {[2, 16].map((base) => (
          <button
            key={base}
            type="button"
            className={`quiz-choice${tab === base ? ' selected' : ''}`}
            onClick={() => setTab(base)}
          >
            {BASE_LABEL[base]}
          </button>
        ))}
      </div>
      <PracticeDivision initialValue={example.value} base={tab} />
    </div>
  )
}

function PositionalHubLab({ example }) {
  const presets = example.presets ?? []
  const initialId = example.defaultPresetId ?? presets[0]?.id
  const [presetId, setPresetId] = useState(initialId)
  const preset = presets.find((item) => item.id === presetId) ?? presets[0]
  if (!preset) return null

  const active = {
    ...example,
    digits: preset.digits,
    fromBase: preset.fromBase,
    tip: preset.tip ?? example.tip,
    lead: '',
  }

  return (
    <div className="num-lab">
      <p>{example.lead}</p>
      <p className="muted small">{example.tip}</p>
      <div className="concepts-base-tabs" role="tablist" aria-label="أمثلة التنوين الموضعي">
        {presets.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={presetId === item.id}
            className={`concepts-base-tab${presetId === item.id ? ' active' : ''}`}
            onClick={() => setPresetId(item.id)}
          >
            {item.label} · {item.fromBase}
          </button>
        ))}
      </div>
      <PositionalLab key={`${preset.id}-${preset.digits}`} example={active} />
    </div>
  )
}

function ArithmeticHubLab({ example }) {
  const presets = example.presets ?? []
  const initialId = example.defaultPresetId ?? presets[0]?.id
  const [presetId, setPresetId] = useState(initialId)
  const preset = presets.find((item) => item.id === presetId) ?? presets[0]
  if (!preset) return null

  const active = {
    ...example,
    op: preset.op,
    base: preset.base,
    left: preset.left,
    right: preset.right,
    tip: preset.tip ?? example.tip,
    lead: '',
  }

  return (
    <div className="num-lab">
      <p>{example.lead}</p>
      <p className="muted small">{example.tip}</p>
      <div className="concepts-base-tabs" role="tablist" aria-label="عمليات حسابية">
        {presets.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={presetId === item.id}
            className={`concepts-base-tab${presetId === item.id ? ' active' : ''}`}
            onClick={() => setPresetId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <ArithmeticLab key={`${preset.id}-${preset.left}-${preset.right}`} example={active} />
    </div>
  )
}

function PracticeHubLab({ example }) {
  const presets = example.presets ?? []
  const initialId = example.defaultPresetId ?? presets[0]?.id
  const [presetId, setPresetId] = useState(initialId)
  const preset = presets.find((item) => item.id === presetId) ?? presets[0]
  if (!preset) return null

  const active = {
    ...example,
    ...preset,
    tip: preset.tip ?? example.tip,
    lead: '',
  }

  return (
    <div className="num-lab">
      <p>{example.lead}</p>
      <p className="muted small">{example.tip}</p>
      <div className="concepts-base-tabs" role="tablist" aria-label="تمارين محلولة">
        {presets.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={presetId === item.id}
            className={`concepts-base-tab${presetId === item.id ? ' active' : ''}`}
            onClick={() => setPresetId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {preset.lab === 'positional' ? (
        <PositionalLab key={`pos-${preset.id}`} example={active} />
      ) : null}
      {preset.lab === 'division' ? (
        <DivisionLab key={`div-${preset.id}`} example={active} />
      ) : null}
      {preset.lab === 'arithmetic' ? (
        <ArithmeticLab key={`arith-${preset.id}`} example={active} />
      ) : null}
    </div>
  )
}

function PositionalLab({ example }) {
  const [rawDigits, setRawDigits] = useState(example.digits)
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState([])
  const [product, setProduct] = useState('')
  const [feedback, setFeedback] = useState('')
  const [finalGuess, setFinalGuess] = useState('')

  const digits = rawDigits
  const digitsOk = isValidDigits(digits, example.fromBase)
  const rows = useMemo(
    () => (digitsOk ? positionalBreakdown(digits, example.fromBase) : []),
    [digits, digitsOk, example.fromBase],
  )
  const answer = digitsOk ? String(Number.parseInt(digits, example.fromBase)) : ''
  const done = digitsOk && rows.length > 0 && solved.length >= rows.length
  const current = rows[index]
  const partial = solved.reduce((sum, row) => sum + row.product, 0)
  const finalOk = finalGuess.trim() === answer

  useEffect(() => {
    setRawDigits(example.digits)
  }, [example])

  useEffect(() => {
    setIndex(0)
    setSolved([])
    setProduct('')
    setFeedback('')
    setFinalGuess('')
  }, [digits, example.fromBase])

  function check() {
    if (!current) return
    if (Number(product) !== current.product) {
      setFeedback(`غلط. احسب ${current.digit} × ${current.place}.`)
      return
    }
    const next = [...solved, current]
    setSolved(next)
    setFeedback('صح ✓')
    setProduct('')
    if (next.length < rows.length) setIndex(next.length)
  }

  function reveal() {
    if (!current) return
    setProduct(String(current.product))
    setFeedback('اتملّى الناتج — راجعّه واضغط تأكيد.')
  }

  function reset() {
    setIndex(0)
    setSolved([])
    setProduct('')
    setFeedback('')
    setFinalGuess('')
  }

  function restoreExample() {
    setRawDigits(example.digits)
  }

  return (
    <div className="num-lab">
      {example.lead ? <p>{example.lead}</p> : null}
      {example.tip ? <p className="muted small">{example.tip}</p> : null}
      <div className="formula-edit" dir="ltr">
        <span>(</span>
        <input
          className="formula-input"
          dir="ltr"
          style={{ width: formulaInputWidth(rawDigits) }}
          value={rawDigits}
          onChange={(event) => setRawDigits(sanitizeDigits(event.target.value, example.fromBase))}
          aria-label={`الرقم بقاعدة ${example.fromBase}`}
          title="عدّل الرقم وجرّب قيمة تانية"
        />
        <span>){BASE_SUB[example.fromBase]} → (?)₁₀</span>
      </div>
      <p className="muted small">تقدر تغيّر الرقم فوق وتتمرّن على أي قيمة. زرار «رجّع رقم المثال» يعيده للأصل.</p>
      {!digitsOk ? (
        <p className="hint">
          اكتب رقم صحيح بقاعدة {example.fromBase} (خانات مسموحة: {allowedDigitSet(example.fromBase)}).
        </p>
      ) : null}

      {digitsOk && solved.length ? (
        <table>
          <thead>
            <tr>
              <th>خانة</th>
              <th>الوزن</th>
              <th>الناتج</th>
            </tr>
          </thead>
          <tbody>
            {solved.map((row) => (
              <tr key={`${row.ch}-${row.power}`}>
                <td dir="ltr">{row.ch}</td>
                <td dir="ltr">
                  {example.fromBase}^{row.power} = {row.place}
                </td>
                <td>{row.product}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      {digitsOk && !done && current ? (
        <div className="practice-card">
          <p className="practice-prompt">
            الخانة <b dir="ltr">{current.ch}</b> ووزنها <b dir="ltr">{current.place}</b>. كام الناتج؟
          </p>
          <label className="field grow">
            <span>
              {current.digit} × {current.place} =
            </span>
            <input
              dir="ltr"
              inputMode="numeric"
              value={product}
              onChange={(event) => setProduct(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') check()
              }}
              placeholder="؟"
            />
          </label>
          <div className="actions">
            <button type="button" className="primary" onClick={check}>
              تأكيد
            </button>
            <button type="button" onClick={reveal}>
              ساعدني
            </button>
            <button type="button" className="ghost" onClick={reset}>
              من الأول
            </button>
            <button type="button" className="ghost" onClick={restoreExample}>
              رجّع رقم المثال
            </button>
          </div>
          {feedback ? <p className={feedback.startsWith('صح') ? 'hint ok-hint' : 'hint'}>{feedback}</p> : null}
          {solved.length ? (
            <p className="muted small">
              المجموع حتى الآن: <b dir="ltr">{partial}</b>
            </p>
          ) : null}
        </div>
      ) : null}

      {done ? (
        <div className="practice-card">
          <p>
            اجمع كل النواتج. المجموع الجزئي = <b dir="ltr">{partial}</b>
          </p>
          <label className="field grow">
            <span>الناتج العشري النهائي</span>
            <input dir="ltr" value={finalGuess} onChange={(event) => setFinalGuess(event.target.value)} />
          </label>
          {finalGuess ? (
            <p className={finalOk ? 'hint ok-hint' : 'hint'}>{finalOk ? `صح ✓ = ${answer}₁₀` : 'راجع الجمع.'}</p>
          ) : null}
          <div className="actions">
            <button type="button" className="ghost" onClick={reset}>
              أعد التمرين
            </button>
            <button type="button" className="ghost" onClick={restoreExample}>
              رجّع رقم المثال
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function ArithmeticLab({ example }) {
  const [left, setLeft] = useState(example.left)
  const [right, setRight] = useState(example.right)
  const [guess, setGuess] = useState('')
  const [checked, setChecked] = useState(false)
  const sub = BASE_SUB[example.base]
  const answer = useMemo(
    () => computeArithmeticAnswer(left, right, example.op, example.base),
    [left, right, example.op, example.base],
  )
  const operandsOk = answer != null
  const ok = operandsOk && guess.trim().toUpperCase() === answer
  const lineWidth = Math.max(left.length, right.length) + 2

  useEffect(() => {
    setLeft(example.left)
    setRight(example.right)
    setGuess('')
    setChecked(false)
  }, [example])

  useEffect(() => {
    setGuess('')
    setChecked(false)
  }, [left, right, example.op, example.base])

  function reset() {
    setGuess('')
    setChecked(false)
  }

  function restoreExample() {
    setLeft(example.left)
    setRight(example.right)
  }

  return (
    <div className="num-lab">
      {example.lead ? <p>{example.lead}</p> : null}
      {example.tip ? <p className="muted small">{example.tip}</p> : null}
      <div className="formula-edit" dir="ltr">
        <input
          className="formula-input"
          dir="ltr"
          style={{ width: formulaInputWidth(left) }}
          value={left}
          onChange={(event) => setLeft(sanitizeDigits(event.target.value, example.base))}
          aria-label="المعامل الأول"
          title="عدّل الرقم الأول"
        />
        <span>{example.op}</span>
        <input
          className="formula-input"
          dir="ltr"
          style={{ width: formulaInputWidth(right) }}
          value={right}
          onChange={(event) => setRight(sanitizeDigits(event.target.value, example.base))}
          aria-label="المعامل الثاني"
          title="عدّل الرقم الثاني"
        />
        <span>= (?){sub}</span>
      </div>
      <p className="muted small">تقدر تعدّل الرقمين فوق وتتمرّن. زرار «رجّع أرقام المثال» يعيدهم للأصل.</p>
      {!operandsOk ? (
        <p className="hint">
          {example.op === '-'
            ? 'اكتب رقمين صحيحين، وخلي الأول أكبر من أو يساوي التاني (مافيش ناتج سالب هنا).'
            : `اكتب رقمين صحيحين بقاعدة ${example.base} (خانات: ${allowedDigitSet(example.base)}).`}
        </p>
      ) : null}
      <pre className="arith-pre big" dir="ltr">
        {[
          `  ${left || '?'}`,
          `${example.op} ${right || '?'}`,
          '-'.repeat(Math.max(lineWidth, 3)),
          checked && ok ? `  ${answer}` : '  ?',
        ].join('\n')}
      </pre>
      <label className="field grow">
        <span>اكتب الناتج بنفسك</span>
        <input
          dir="ltr"
          value={guess}
          disabled={!operandsOk}
          onChange={(event) => {
            setGuess(event.target.value)
            setChecked(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && operandsOk) setChecked(true)
          }}
          placeholder="الناتج"
        />
      </label>
      <div className="actions">
        <button type="button" className="primary" disabled={!operandsOk} onClick={() => setChecked(true)}>
          صحّح إجابتي
        </button>
        <button
          type="button"
          disabled={!operandsOk}
          onClick={() => {
            setGuess(answer)
            setChecked(true)
          }}
        >
          ساعدني (أظهر الناتج)
        </button>
        <button type="button" className="ghost" onClick={reset}>
          من الأول
        </button>
        <button type="button" className="ghost" onClick={restoreExample}>
          رجّع أرقام المثال
        </button>
      </div>
      {checked && operandsOk ? (
        <p className={ok ? 'hint ok-hint' : 'hint'}>
          {ok
            ? `صح ✓ (${left})${sub} ${example.op} (${right})${sub} = (${answer})${sub}`
            : 'غلط — راجع الترحيل أو الاستعارة، أو اضغط ساعدني.'}
        </p>
      ) : null}
    </div>
  )
}

const CONCEPT_QUESTIONS = [
  {
    id: 'q-bit',
    prompt: 'Bit اختصار لإيه؟',
    choices: ['Binary integer', 'Binary digit', 'Base index', 'Byte item'],
    answer: 1,
    explain: 'Bit = Binary digit — أصغر وحدة: 0 أو 1.',
  },
  {
    id: 'q-base',
    prompt: 'Base (القاعدة) تعني؟',
    choices: [
      'أكبر خانة في الرقم',
      'عدد الرموز المختلفة بما فيها الصفر',
      'عدد البتات في البايت',
      'قيمة الرقم بالعشري فقط',
    ],
    answer: 1,
    explain: 'القاعدة = عدد الرموز المتاحة في النظام (بما فيها الصفر).',
  },
  {
    id: 'q-oct-max',
    prompt: 'في الثماني (Base 8)، أكبر خانة مسموحة؟',
    choices: ['9', '7', '8', 'F'],
    answer: 1,
    explain: 'الثماني رموزه 0–7 فقط. الخانة 8 مش مسموحة.',
  },
  {
    id: 'q-hex-a',
    prompt: 'الخانة A في السداسي تساوي كام بالعشري؟',
    choices: ['10', '11', '15', '16'],
    answer: 0,
    explain: 'A=10 · B=11 · … · F=15. مثال: 10₁₀ = A₁₆.',
  },
  {
    id: 'q-digit-8',
    prompt: 'هل الخانة 8 صحيحة في النظام الثماني؟',
    choices: ['صح', 'غلط'],
    answer: 1,
    explain: 'غلط — الثماني يوقف عند 7. الخانة 8 تظهر من Base 10 فصاعدًا.',
  },
  {
    id: 'q-bin-only',
    prompt: 'أي قاعدة بتستخدم رموز 0 و 1 بس؟',
    choices: ['عشري', 'ثماني', 'ثنائي', 'سداسي'],
    answer: 2,
    explain: 'الثنائي (Base 2) لغة الآلة: On/Off ↔ 1/0.',
  },
]

const BASE_CARDS = [
  { base: 2, title: 'ثنائي · 2', blurb: '0 و 1. لغة الآلة والمنطق.' },
  { base: 8, title: 'ثماني · 8', blurb: '0–7. اختصار لمجموعات من 3 بتات.' },
  { base: 10, title: 'عشري · 10', blurb: '0–9. أصل العد على الصوابع.' },
  { base: 16, title: 'سداسي · 16', blurb: '0–9 ثم A–F. عناوين وشبكات.' },
]

function ConceptsLab({ example }) {
  const [activeBase, setActiveBase] = useState(2)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [solved, setSolved] = useState([])
  const done = solved.length >= CONCEPT_QUESTIONS.length
  const current = CONCEPT_QUESTIONS[index]
  const allowed = allowedDigitSet(activeBase)

  function checkChoice(choiceIndex) {
    if (done || picked !== null) return
    setPicked(choiceIndex)
    const ok = choiceIndex === current.answer
    setFeedback(ok ? `صح ✓ ${current.explain}` : `غلط — ${current.explain}`)
    if (ok) {
      setSolved((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]))
    }
  }

  function nextQuestion() {
    if (index >= CONCEPT_QUESTIONS.length - 1) return
    setIndex((prev) => prev + 1)
    setPicked(null)
    setFeedback('')
  }

  function resetQuiz() {
    setIndex(0)
    setPicked(null)
    setFeedback('')
    setSolved([])
  }

  return (
    <div className="num-lab concepts-lab">
      <p>{example.lead}</p>
      <p className="muted small">{example.tip}</p>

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

      <div className="practice-card">
        <p className="practice-prompt">اختَر قاعدة وشوف الرموز المسموحة</p>
        <div className="concepts-base-tabs" role="tablist" aria-label="القواعد">
          {BASE_CARDS.map((card) => (
            <button
              key={card.base}
              type="button"
              role="tab"
              aria-selected={activeBase === card.base}
              className={`concepts-base-tab${activeBase === card.base ? ' active' : ''}`}
              onClick={() => setActiveBase(card.base)}
            >
              {card.title}
            </button>
          ))}
        </div>
        <p className="small muted">{BASE_CARDS.find((card) => card.base === activeBase)?.blurb}</p>
        <div className="concepts-digits" dir="ltr" aria-label={`رموز القاعدة ${activeBase}`}>
          {DIGITS.split('').map((ch, digitIndex) => {
            const on = digitIndex < activeBase
            return (
              <span key={ch} className={`concepts-digit${on ? ' on' : ''}`} title={on ? 'مسموح' : 'مش مسموح'}>
                {ch}
              </span>
            )
          })}
        </div>
        <p className="small">
          Base {activeBase}: الرموز <b dir="ltr">{allowed.split('').join(' · ')}</b> ({activeBase} رمز
          بما فيها الصفر).
        </p>
      </div>

      <div className="practice-card">
        {done ? (
          <>
            <p className="practice-prompt">خلّصت الأسئلة ✓</p>
            <p className="hint ok-hint">
              تمام — Digit رمز، Bit = 0/1، والقاعدة تحدد الرموز. أمثلة: 10₁₀ = A₁₆ و 11₁₀ = B₁₆.
            </p>
            <div className="convert-controls">
              <button type="button" className="ghost" onClick={resetQuiz}>
                أعد التمرين
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="practice-prompt">
              سؤال {index + 1} من {CONCEPT_QUESTIONS.length}
            </p>
            <p>{current.prompt}</p>
            <div className="quiz-choices">
              {current.choices.map((choice, choiceIndex) => (
                <button
                  key={choice}
                  type="button"
                  className={`quiz-choice${picked === choiceIndex ? ' selected' : ''}${
                    picked !== null && choiceIndex === current.answer ? ' is-answer' : ''
                  }`}
                  onClick={() => checkChoice(choiceIndex)}
                >
                  {choice}
                </button>
              ))}
            </div>
            {feedback ? <p className={picked === current.answer ? 'hint ok-hint' : 'hint'}>{feedback}</p> : null}
            <div className="convert-controls">
              {picked === current.answer && index < CONCEPT_QUESTIONS.length - 1 ? (
                <button type="button" className="primary" onClick={nextQuestion}>
                  السؤال التالي
                </button>
              ) : null}
              {picked !== null && picked !== current.answer ? (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setPicked(null)
                    setFeedback('')
                  }}
                >
                  حاول تاني
                </button>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const SUMMARY_RULES = [
  {
    id: 'to-dec',
    title: 'أي قاعدة ← عشري',
    body: 'فكّك بالتنوين الموضعي: خانة × قاعدة^الأس، واجمع.',
  },
  {
    id: 'from-dec',
    title: 'عشري ← أي قاعدة',
    body: 'اقسم على القاعدة وخُد الباقي من تحت لفوق (LSB→MSB).',
  },
  {
    id: 'bin-oct',
    title: 'ثنائي ↔ ثماني',
    body: 'جمّع أو فكّك كل 3 بتات.',
  },
  {
    id: 'bin-hex',
    title: 'ثنائي ↔ سداسي',
    body: 'جمّع أو فكّك كل 4 بتات.',
  },
]

const SUMMARY_QUESTIONS = [
  {
    id: 'sq-pos',
    prompt: 'عشان تحوّل 1101₂ لعشري، أنسب طريقة؟',
    choices: ['قسمة متكررة على 2', 'تنوين موضعي (خانة × وزن)', 'تجميع كل 3 بتات', 'تجميع كل 4 بتات'],
    answer: 1,
    explain: 'من أي قاعدة ← عشري: فكّك الأوزان واجمع.',
  },
  {
    id: 'sq-div',
    prompt: 'عشان تحوّل 8039₁₀ لسداسي، أنسب طريقة؟',
    choices: ['تنوين موضعي فقط', 'قسمة متكررة على 16', 'تجميع كل 3 بتات', 'طرح الباقي من 16'],
    answer: 1,
    explain: 'من عشري ← أي قاعدة: اقسم وخُد الباقي من تحت لفوق. الناتج 1F67₁₆.',
  },
  {
    id: 'sq-oct',
    prompt: 'ثنائي ↔ ثماني بيتم بتجميع كام بت؟',
    choices: ['2', '3', '4', '8'],
    answer: 1,
    explain: 'كل خانة ثماني = 3 بتات ثنائية.',
  },
  {
    id: 'sq-hex',
    prompt: 'ثنائي ↔ سداسي بيتم بتجميع كام بت؟',
    choices: ['2', '3', '4', '16'],
    answer: 2,
    explain: 'كل خانة سداسي = 4 بتات ثنائية.',
  },
  {
    id: 'sq-group',
    prompt: '10101101₂ بالسداسي؟ (جمّع كل 4 من اليمين)',
    choices: ['AD₁₆', 'A5₁₆', 'D5₁₆', 'B5₁₆'],
    answer: 0,
    explain: '1010|1101 → A|D → AD₁₆.',
  },
]

function groupBits(bits, size) {
  const padded = bits.padStart(Math.ceil(bits.length / size) * size, '0')
  const chunks = []
  for (let i = 0; i < padded.length; i += size) {
    chunks.push(padded.slice(i, i + size))
  }
  return chunks
}

function SummaryLab({ example }) {
  const [groupSize, setGroupSize] = useState(4)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [solved, setSolved] = useState([])
  const sampleBits = '10101101'
  const chunks = useMemo(() => groupBits(sampleBits, groupSize), [groupSize])
  const groupedValue = chunks.map((chunk) => Number.parseInt(chunk, 2).toString(groupSize === 3 ? 8 : 16).toUpperCase()).join('')
  const done = solved.length >= SUMMARY_QUESTIONS.length
  const current = SUMMARY_QUESTIONS[index]

  function checkChoice(choiceIndex) {
    if (done || picked !== null) return
    setPicked(choiceIndex)
    const ok = choiceIndex === current.answer
    setFeedback(ok ? `صح ✓ ${current.explain}` : `غلط — ${current.explain}`)
    if (ok) {
      setSolved((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]))
    }
  }

  function nextQuestion() {
    if (index >= SUMMARY_QUESTIONS.length - 1) return
    setIndex((prev) => prev + 1)
    setPicked(null)
    setFeedback('')
  }

  function resetQuiz() {
    setIndex(0)
    setPicked(null)
    setFeedback('')
    setSolved([])
  }

  return (
    <div className="num-lab concepts-lab">
      <p>{example.lead}</p>
      <p className="muted small">{example.tip}</p>

      <div className="gate-grid bases-grid">
        {SUMMARY_RULES.map((rule) => (
          <div key={rule.id} className="gate-card">
            <h3>{rule.title}</h3>
            <p className="small">{rule.body}</p>
          </div>
        ))}
      </div>

      <div className="practice-card">
        <p className="practice-prompt">تجميع البتات · مثال 10101101₂</p>
        <div className="concepts-base-tabs" role="tablist" aria-label="حجم المجموعة">
          <button
            type="button"
            role="tab"
            aria-selected={groupSize === 3}
            className={`concepts-base-tab${groupSize === 3 ? ' active' : ''}`}
            onClick={() => setGroupSize(3)}
          >
            كل 3 → ثماني
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={groupSize === 4}
            className={`concepts-base-tab${groupSize === 4 ? ' active' : ''}`}
            onClick={() => setGroupSize(4)}
          >
            كل 4 → سداسي
          </button>
        </div>
        <div className="formula" dir="ltr">
          {chunks.join(' | ')} → {groupedValue}
          {groupSize === 3 ? '₈' : '₁₆'}
        </div>
        <p className="small muted">
          {groupSize === 3
            ? 'من اليمين: كل 3 بتات = خانة ثماني واحدة.'
            : 'من اليمين: كل 4 بتات = خانة سداسي واحدة.'}
        </p>
      </div>

      <div className="practice-card">
        {done ? (
          <>
            <p className="practice-prompt">خلّصت ملخص التحويل ✓</p>
            <p className="hint ok-hint">
              تمام — تنوين للعشري، قسمة من العشري، و3/4 بتات للثماني والسداسي.
            </p>
            <div className="convert-controls">
              <button type="button" className="ghost" onClick={resetQuiz}>
                أعد التمرين
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="practice-prompt">
              سؤال {index + 1} من {SUMMARY_QUESTIONS.length}
            </p>
            <p>{current.prompt}</p>
            <div className="quiz-choices">
              {current.choices.map((choice, choiceIndex) => (
                <button
                  key={choice}
                  type="button"
                  className={`quiz-choice${picked === choiceIndex ? ' selected' : ''}${
                    picked !== null && choiceIndex === current.answer ? ' is-answer' : ''
                  }`}
                  onClick={() => checkChoice(choiceIndex)}
                >
                  {choice}
                </button>
              ))}
            </div>
            {feedback ? <p className={picked === current.answer ? 'hint ok-hint' : 'hint'}>{feedback}</p> : null}
            <div className="convert-controls">
              {picked === current.answer && index < SUMMARY_QUESTIONS.length - 1 ? (
                <button type="button" className="primary" onClick={nextQuestion}>
                  السؤال التالي
                </button>
              ) : null}
              {picked !== null && picked !== current.answer ? (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setPicked(null)
                    setFeedback('')
                  }}
                >
                  حاول تاني
                </button>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function NumberingWorkbench({ example }) {
  return (
    <article className="lesson numbering-workbench">
      <section className="example-lesson">
        <div className="example-kicker">{example.kicker}</div>
        <h2 className="example-title">{example.title}</h2>
        <p className="muted">{example.summary}</p>
        {example.kind === 'concepts' ? <ConceptsLab example={example} /> : null}
        {example.kind === 'summary' ? <SummaryLab example={example} /> : null}
        {example.kind === 'division' ? <DivisionLab example={example} /> : null}
        {example.kind === 'dual' ? <DualLab example={example} /> : null}
        {example.kind === 'positional' ? <PositionalLab example={example} /> : null}
        {example.kind === 'positional-hub' ? (
          <PositionalHubLab key={example.id} example={example} />
        ) : null}
        {example.kind === 'arithmetic' ? <ArithmeticLab example={example} /> : null}
        {example.kind === 'arithmetic-hub' ? (
          <ArithmeticHubLab key={example.id} example={example} />
        ) : null}
        {example.kind === 'practice-hub' ? (
          <PracticeHubLab key={example.id} example={example} />
        ) : null}
      </section>
    </article>
  )
}
