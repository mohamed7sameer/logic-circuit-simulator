import { useId } from 'react'
import { EXAMPLES } from '../examples'
import BoolText, { Formula } from './BoolText'
import Quiz from './Quiz'
import { GATES_QUIZ } from '../content/quizzes'

const FLOW_COLORS = {
  AND: ['#b7f7cd', '#3ddc6e', '#16a34a'],
  OR: ['#b6f3fb', '#2ec8e6', '#0891b2'],
  NOT: ['#e9d5ff', '#a855f7', '#7c3aed'],
  NAND: ['#fde68a', '#f5b400', '#d97706'],
  XOR: ['#bfdbfe', '#3b82f6', '#1d4ed8'],
}

function withTitleOverride(example, titleOverrides) {
  if (!example) return null
  const title = titleOverrides?.[example.id]
  if (title == null) return example
  return { ...example, title, formula: title }
}

function FlowDefs({ uid, types }) {
  return (
    <defs>
      {types.map((type) => (
        <linearGradient key={type} id={`fg-${uid}-${type}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={FLOW_COLORS[type][0]} />
          <stop offset="42%" stopColor={FLOW_COLORS[type][1]} />
          <stop offset="100%" stopColor={FLOW_COLORS[type][2]} />
        </linearGradient>
      ))}
    </defs>
  )
}

function IoBox({ x, y, w, h, label, out = false }) {
  const nx = Number(x)
  const ny = Number(y)
  const nw = Number(w)
  const nh = Number(h)
  return (
    <g>
      <rect className={out ? 'io out' : 'io'} x={nx} y={ny} width={nw} height={nh} rx="8" />
      <text className={out ? 'out-text' : 'io-text'} x={nx + nw / 2} y={ny + nh / 2 + 5} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

function FlowGate({ type, x, y, w, h, uid, pins }) {
  const fill = `url(#fg-${uid}-${type})`
  const mid = y + h / 2
  const right = x + w
  const top = y + 5
  const bot = y + h - 5

  if (type === 'NOT') {
    const tip = right - 28
    return (
      <g>
        <path className="wire" d={`M${x} ${mid} H${x + 14}`} />
        <path className="glyph" d={`M${x + 14} ${top} L${x + 14} ${bot} L${tip} ${mid} Z`} fill={fill} />
        <circle className="glyph" cx={tip + 8} cy={mid} r="6.5" fill={fill} />
        <path className="wire" d={`M${tip + 14.5} ${mid} H${right}`} />
      </g>
    )
  }

  const nand = type === 'NAND'
  const curved = type === 'OR' || type === 'XOR'
  const pinLeads = pins.map((pin) => (
    <path key={pin} className="wire" d={`M${x} ${pin} H${x + (type === 'XOR' ? 16 : 22)}`} />
  ))

  if (!curved) {
    const radius = (bot - top) / 2
    const reserve = nand ? 34 : 20
    const apex = right - reserve
    const neck = apex - radius
    const bubble = apex + 6
    return (
      <g>
        {pinLeads}
        <path className="glyph" d={`M${x} ${top} H${neck} A${radius} ${radius} 0 0 1 ${neck} ${bot} H${x} Z`} fill={fill} />
        {nand ? <circle className="glyph" cx={bubble} cy={mid} r="6.5" fill={fill} /> : null}
        <path className="wire" d={`M${nand ? bubble + 6.5 : apex} ${mid} H${right}`} />
      </g>
    )
  }

  const back = type === 'XOR' ? x + 16 : x + 4
  const nose = right - 20
  return (
    <g>
      {pinLeads}
      {type === 'XOR' ? (
        <path className="xor-arc" stroke={FLOW_COLORS.XOR[1]} d={`M${x + 3} ${top} Q${x + 18} ${mid} ${x + 3} ${bot}`} />
      ) : null}
      <path
        className="glyph"
        d={`M${back} ${top} Q${nose - 16} ${top} ${nose} ${mid} Q${nose - 16} ${bot} ${back} ${bot} Q${back + 18} ${mid} ${back} ${top} Z`}
        fill={fill}
      />
      <path className="wire" d={`M${nose} ${mid} H${right}`} />
    </g>
  )
}

function Bit({ value }) {
  return <td className={value ? 'bit-1' : 'bit-0'}>{value}</td>
}

function SimpleFlow({ inputs, gate }) {
  const uid = useId().replace(/:/g, '')
  if (inputs.length === 1) {
    return (
      <svg className="flow-svg" viewBox="0 0 520 120" role="img" aria-label={`${inputs[0]} يدخل على ${gate} ثم OUT`}>
        <FlowDefs uid={uid} types={[gate]} />
        <path className="wire" d="M96 60 H180" />
        <path className="wire" d="M300 60 H360" />
        <IoBox x="20" y="40" w="76" h="40" label={inputs[0]} />
        <FlowGate type={gate} x={180} y={32} w={120} h={56} uid={uid} pins={[60]} />
        <IoBox x="360" y="40" w="70" h="40" label="OUT" out />
      </svg>
    )
  }

  return (
    <svg className="flow-svg" viewBox="0 0 560 180" role="img" aria-label={`${inputs[0]} و ${inputs[1]} يدخلوا على ${gate} ثم OUT`}>
      <FlowDefs uid={uid} types={[gate]} />
      <path className="wire" d="M96 46 H150 V78 H200" />
      <path className="wire" d="M96 134 H150 V102 H200" />
      <path className="wire" d="M324 90 H430" />
      <IoBox x="20" y="26" w="76" h="40" label={inputs[0]} />
      <IoBox x="20" y="114" w="76" h="40" label={inputs[1]} />
      <FlowGate type={gate} x={200} y={58} w={124} h={64} uid={uid} pins={[78, 102]} />
      <IoBox x="430" y="70" w="70" h="40" label="OUT" out />
    </svg>
  )
}

function CompoundFlow() {
  const uid = useId().replace(/:/g, '')
  return (
    <svg className="flow-svg" viewBox="0 0 700 220" role="img" aria-label="A و B يدخلوا على NAND و XOR، وخرجهما يدخل على OR ثم OUT">
      <title>توصيل الدائرة المركّبة</title>
      <FlowDefs uid={uid} types={['NAND', 'XOR', 'OR']} />
      <path className="wire" d="M96 48 H150 V37 H248" />
      <path className="wire" d="M150 48 V165 H248" />
      <path className="wire" d="M96 172 H200 V183 H248" />
      <path className="wire" d="M200 172 V55 H248" />
      <path className="wire" d="M372 46 H400 V101 H468" />
      <path className="wire" d="M372 174 H430 V119 H468" />
      <path className="wire" d="M592 110 H612" />
      <circle className="joint" cx="150" cy="48" r="3.5" />
      <circle className="joint" cx="200" cy="172" r="3.5" />
      <IoBox x="20" y="28" w="76" h="40" label="A" />
      <IoBox x="20" y="152" w="76" h="40" label="B" />
      <FlowGate type="NAND" x={248} y={18} w={124} h={56} uid={uid} pins={[37, 55]} />
      <FlowGate type="XOR" x={248} y={146} w={124} h={56} uid={uid} pins={[165, 183]} />
      <FlowGate type="OR" x={468} y={82} w={124} h={56} uid={uid} pins={[101, 119]} />
      <IoBox x="612" y="90" w="70" h="40" label="OUT" out />
    </svg>
  )
}

function ThreeInputFlow({ gate }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      className="flow-svg"
      viewBox="0 0 700 240"
      role="img"
      aria-label={`A و B يدخلوا على ${gate}، والناتج مع C على ${gate} تانية ثم OUT`}
    >
      <title>{`توصيل ${gate} بثلاث مدخلات`}</title>
      <FlowDefs uid={uid} types={[gate]} />
      <path className="wire" d="M96 46 H150 V66 H200" />
      <path className="wire" d="M96 120 H160 V94 H200" />
      <path className="wire" d="M324 80 H370 V118 H420" />
      <path className="wire" d="M96 200 H370 V142 H420" />
      <path className="wire" d="M544 130 H560" />
      <IoBox x="20" y="26" w="76" h="40" label="A" />
      <IoBox x="20" y="100" w="76" h="40" label="B" />
      <IoBox x="20" y="180" w="76" h="40" label="C" />
      <FlowGate type={gate} x={200} y={48} w={124} h={64} uid={uid} pins={[66, 94]} />
      <FlowGate type={gate} x={420} y={98} w={124} h={64} uid={uid} pins={[118, 142]} />
      <IoBox x="560" y="110" w="70" h="40" label="OUT" out />
    </svg>
  )
}

function CaseTable({ headers, rows, why, current }) {
  return (
    <table>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header} dir="ltr">
              <BoolText text={header} />
            </th>
          ))}
          <th>السبب</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={row.join('')} className={index === current ? 'cur' : undefined}>
            {row.map((value, bit) => (
              <Bit key={bit} value={value} />
            ))}
            <td className="why">
              <BoolText text={why[index]} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ShowButton({ example, keptEdits, onShow }) {
  return (
    <div className="lesson-cta">
      <p className="muted small">المثال ده مستقل. تعديلك عليه مش بيغيّر باقي الأمثلة.</p>
      {keptEdits ? <p className="muted small">تعديل المثال ده محفوظ. الزرار يرجّعك للوحته.</p> : null}
      <button type="button" className="primary big" onClick={() => onShow(example.id)}>
        {keptEdits ? 'ارجع لتعديلك' : 'أظهر المثال'}
      </button>
    </div>
  )
}

function SimpleExample({ example, keptEdits, onShow }) {
  return (
    <section className="example-lesson" id={`example-${example.id}`}>
      <div className="example-kicker">{example.kicker}</div>
      <h2 className="example-title">{example.title}</h2>
      <p>{example.lead}</p>
      <SimpleFlow {...example.flow} />
      <ol className="steps">
        {example.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <Formula text={example.formula} />
      <ul className="symbol-list">
        {example.symbols.map((symbol) => (
          <li key={symbol.expr}>
            <b dir="ltr">
              <BoolText text={symbol.expr} />
            </b>{' '}
            {symbol.text}
          </li>
        ))}
      </ul>
      <p className="small">الصف المعلّم هو وضع البداية لما المثال ده يفتح.</p>
      <CaseTable headers={example.headers} rows={example.rows} why={example.why} current={example.current} />
      <p>{example.conclusion}</p>
      <ShowButton example={example} keptEdits={keptEdits} onShow={onShow} />
    </section>
  )
}

function CompoundExample({ example, keptEdits, onShow }) {
  return (
    <section className="example-lesson" id={`example-${example.id}`}>
      <div className="example-kicker">{example.kicker}</div>
      <h2 className="example-title">{example.title}</h2>
      <p>
        عندنا مدخلين، A و B. الاتنين بيتوصلوا ببوابتين في نفس الوقت: NAND و XOR. خرج البوابتين بيدخل على بوابة OR،
        وخرج الـ OR هو ناتج الدائرة.
      </p>
      <CompoundFlow />
      <p className="muted small">الإشارة ماشية من A و B على الشمال لحد OUT على اليمين.</p>
      <ol className="steps">
        <li>A و B يتوصلوا بمدخلي NAND.</li>
        <li>نفس A و B يتوصلوا بمدخلي XOR.</li>
        <li>خرج NAND يدخل أول مدخل في OR.</li>
        <li>خرج XOR يدخل تاني مدخل في OR.</li>
        <li>خرج OR يتوصل بمكون OUT.</li>
      </ol>
      <Formula text={example.formula} />
      <ul className="symbol-list">
        <li>
          <b dir="ltr">
            <BoolText text="¬(A · B)" />
          </b>{' '}
          يعني NAND.
        </li>
        <li>
          <b dir="ltr">A ⊕ B</b> يعني XOR.
        </li>
        <li>
          <b dir="ltr">+</b> هنا معناها OR، ومش جمع حسابي.
        </li>
      </ul>
      <div className="gate-grid">
        <div className="gate-card">
          <h3>NAND</h3>
          <p>بتطلع 0 بس لما A و B الاتنين 1.</p>
        </div>
        <div className="gate-card">
          <h3>XOR</h3>
          <p>بتطلع 1 لما المدخلين مختلفين.</p>
        </div>
        <div className="gate-card">
          <h3>OR</h3>
          <p>بتطلع 1 لو ناتج واحد على الأقل 1.</p>
        </div>
      </div>
      <p className="small">الصف المعلّم هو وضع البداية: A = 1 و B = 0.</p>
      <CaseTable
        headers={['A', 'B', 'NAND', 'XOR', 'OUT']}
        rows={[
          [0, 0, 1, 0, 1],
          [0, 1, 1, 1, 1],
          [1, 0, 1, 1, 1],
          [1, 1, 0, 0, 0],
        ]}
        why={[
          'NAND طلعت 1، فـ OR تطلع 1',
          'NAND و XOR الاتنين 1',
          'المدخلين مختلفين، والاتنين 1',
          'مفيش 1 يدخل على OR، فالخرج 0',
        ]}
        current={2}
      />
      <p>
        الخرج بيبقى 0 في حالة واحدة: A و B الاتنين 1. جدول NAND لوحده بيدّي نفس الأرقام، فالدائرة دي بتكافئ بوابة NAND،
        وبتوضّح إزاي الإشارة بتتمشى على أكتر من بوابة.
      </p>
      <ShowButton example={example} keptEdits={keptEdits} onShow={onShow} />
    </section>
  )
}

function Intro() {
  return (
    <>
      <section className="section-banner">
        <p className="section-banner-kicker">1-28</p>
        <h2>Digital Logics</h2>
        <p className="muted">بداية قسم البوابات المنطقية من الملف.</p>
      </section>

      <section className="lesson-block">
        <h2>أهداف الدرس</h2>
        <ul className="symbol-list">
          <li>تعرّف مفهوم Digital Logic.</li>
          <li>تشرح وظيفة البوابات الأساسية AND و OR و NOT.</li>
          <li>تبني جداول الحقيقة للبوابات.</li>
          <li>تطبّق البوابات على أمثلة من الواقع.</li>
          <li>توضّح أهمية المنطق الرقمي في الكمبيوتر.</li>
        </ul>
      </section>

      <section className="lesson-block">
        <h2>المنطق الرقمي أساس الكمبيوتر</h2>
        <p>
          المنطق الرقمي بيستخدم بوابات منطقية تشتغل على قيم ثنائية (0 و 1). هنبدأ بالبوابات الأساسية: NOT و AND و OR،
          وبعدين نضيف NAND و XOR وندور على دوائر مركّبة وتطبيقات من الواقع.
        </p>
      </section>

      <section className="example-lesson">
        <div className="example-kicker">تعريف</div>
        <h2 className="example-title">إيه هي البوابة المنطقية؟</h2>
        <p>دائرة إلكترونية بتعمل عملية منطقية. المدخلات والمخرجات كلها ثنائية: 0 (LOW / False) أو 1 (HIGH / True).</p>
      </section>

      <section className="example-lesson">
        <div className="example-kicker">الأهمية</div>
        <h2 className="example-title">Importance of Digital Logic</h2>
        <ul className="symbol-list">
          <li>أساس كل أنظمة الكمبيوتر، وبيخليها تعالج بيانات ثنائية (0 و 1).</li>
          <li>البوابات بتبني دوائر زي الجامع، المالتبلكسر، وحدات الذاكرة، والـ CPU.</li>
          <li>بتخلّي الجهاز يحسب ويتخذ قرارات ويخزّن معلومات.</li>
          <li>من غيرها مفيش هواتف ولا لابتوبات ولا أنظمة IoT حديثة.</li>
        </ul>
      </section>

      <section className="example-lesson">
        <div className="example-kicker">جداول الحقيقة</div>
        <h2 className="example-title">كل الاحتمالات = 2ⁿ</h2>
        <p>
          جدول الحقيقة بيعرض كل تركيبات المدخلات والناتج. كل مدخل 0 (LOW/False) أو 1 (HIGH/True). عدد الصفوف =
          2ⁿ: مدخل واحد → 2، مدخلين → 4 (00, 01, 10, 11)، 3 مدخلات → 8.
        </p>
      </section>
    </>
  )
}

function IntermediateFlow() {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      className="flow-svg"
      viewBox="0 0 700 220"
      role="img"
      aria-label="A يدخل على NOT وعلى AND مع B، وخرجهما يدخل على OR ثم OUT"
    >
      <title>توصيل ¬A + A·B</title>
      <FlowDefs uid={uid} types={['NOT', 'AND', 'OR']} />
      <path className="wire" d="M96 48 H150 V60 H200" />
      <path className="wire" d="M150 48 V158 H200" />
      <path className="wire" d="M96 172 H200" />
      <path className="wire" d="M324 60 H370 V101 H420" />
      <path className="wire" d="M324 174 H370 V119 H420" />
      <path className="wire" d="M544 110 H560" />
      <circle className="joint" cx="150" cy="48" r="3.5" />
      <IoBox x="20" y="28" w="76" h="40" label="A" />
      <IoBox x="20" y="152" w="76" h="40" label="B" />
      <FlowGate type="NOT" x={200} y={32} w={124} h={56} uid={uid} pins={[60]} />
      <FlowGate type="AND" x={200} y={142} w={124} h={64} uid={uid} pins={[158, 172]} />
      <FlowGate type="OR" x={420} y={82} w={124} h={56} uid={uid} pins={[101, 119]} />
      <IoBox x="560" y="90" w="70" h="40" label="OUT" out />
    </svg>
  )
}

function ExprFxFlow() {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      className="flow-svg"
      viewBox="0 0 760 260"
      role="img"
      aria-label="y يدخل على NOT ثم مع z على AND، والناتج مع x على OR ثم OUT"
    >
      <title>توصيل F = x + ¬y·z</title>
      <FlowDefs uid={uid} types={['NOT', 'AND', 'OR']} />
      <path className="wire" d="M96 48 H540" />
      <path className="wire" d="M96 130 H200" />
      <path className="wire" d="M96 210 H330 V174 H360" />
      <path className="wire" d="M324 130 H360" />
      <path className="wire" d="M484 152 H510 V72 H540" />
      <path className="wire" d="M664 56 H680" />
      <IoBox x="20" y="28" w="76" h="40" label="x" />
      <IoBox x="20" y="110" w="76" h="40" label="y" />
      <IoBox x="20" y="190" w="76" h="40" label="z" />
      <FlowGate type="NOT" x={200} y={102} w={124} h={56} uid={uid} pins={[130]} />
      <FlowGate type="AND" x={360} y={120} w={124} h={64} uid={uid} pins={[130, 174]} />
      <FlowGate type="OR" x={540} y={28} w={124} h={56} uid={uid} pins={[48, 72]} />
      <IoBox x="680" y="36" w="70" h="40" label="OUT" out />
    </svg>
  )
}

function ExprF2Flow() {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      className="flow-svg"
      viewBox="0 0 780 300"
      role="img"
      aria-label="x مع نفي y على AND، ونفي x مع z على AND، والحدّين على OR ثم OUT"
    >
      <title>توصيل F = x·¬y + ¬x·z</title>
      <FlowDefs uid={uid} types={['NOT', 'AND', 'OR']} />
      <path className="wire" d="M96 48 H200" />
      <path className="wire" d="M96 48 H280 V90 H360" />
      <path className="wire" d="M96 150 H200" />
      <path className="wire" d="M324 48 H360 V90" />
      <path className="wire" d="M324 150 H340 V114 H360" />
      <path className="wire" d="M96 250 H340 V234 H360" />
      <path className="wire" d="M484 102 H520 V130 H560" />
      <path className="wire" d="M484 218 H520 V170 H560" />
      <path className="wire" d="M684 150 H700" />
      <IoBox x="20" y="28" w="76" h="40" label="x" />
      <IoBox x="20" y="130" w="76" h="40" label="y" />
      <IoBox x="20" y="230" w="76" h="40" label="z" />
      <FlowGate type="NOT" x={200} y={20} w={124} h={56} uid={uid} pins={[48]} />
      <FlowGate type="NOT" x={200} y={122} w={124} h={56} uid={uid} pins={[150]} />
      <FlowGate type="AND" x={360} y={70} w={124} h={64} uid={uid} pins={[90, 114]} />
      <FlowGate type="AND" x={360} y={186} w={124} h={64} uid={uid} pins={[210, 234]} />
      <FlowGate type="OR" x={560} y={118} w={124} h={64} uid={uid} pins={[130, 170]} />
      <IoBox x="700" y="130" w="70" h="40" label="OUT" out />
    </svg>
  )
}

function ExprAbCdeFlow() {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      className="flow-svg"
      viewBox="0 0 780 340"
      role="img"
      aria-label="A و B على AND، و C و D على AND ثم مع E على AND، والحدّين على OR ثم OUT"
    >
      <title>توصيل Y = AB + CDE</title>
      <FlowDefs uid={uid} types={['AND', 'OR']} />
      {/* A,B → AND(AB) */}
      <path className="wire" d="M96 46 H150 V66 H200" />
      <path className="wire" d="M96 120 H160 V94 H200" />
      {/* C,D → AND(CD) */}
      <path className="wire" d="M96 190 H150 V206 H200" />
      <path className="wire" d="M96 260 H160 V234 H200" />
      {/* E → AND(CDE) bottom */}
      <path className="wire" d="M96 320 H350 V278 H380" />
      {/* CD → AND(CDE) top */}
      <path className="wire" d="M324 220 H350 V250 H380" />
      {/* AB → OR top */}
      <path className="wire" d="M324 80 H520 V118 H560" />
      {/* CDE → OR bottom */}
      <path className="wire" d="M504 264 H530 V142 H560" />
      {/* OR → OUT */}
      <path className="wire" d="M684 130 H700" />
      <IoBox x="20" y="26" w="76" h="40" label="A" />
      <IoBox x="20" y="100" w="76" h="40" label="B" />
      <IoBox x="20" y="170" w="76" h="40" label="C" />
      <IoBox x="20" y="240" w="76" h="40" label="D" />
      <IoBox x="20" y="300" w="76" h="40" label="E" />
      <FlowGate type="AND" x={200} y={48} w={124} h={64} uid={uid} pins={[66, 94]} />
      <FlowGate type="AND" x={200} y={188} w={124} h={64} uid={uid} pins={[206, 234]} />
      <FlowGate type="AND" x={380} y={232} w={124} h={64} uid={uid} pins={[250, 278]} />
      <FlowGate type="OR" x={560} y={98} w={124} h={64} uid={uid} pins={[118, 142]} />
      <IoBox x="700" y="110" w="70" h="40" label="OUT" out />
    </svg>
  )
}

function ExprSopFlow() {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      className="flow-svg"
      viewBox="0 0 920 440"
      role="img"
      aria-label="ثلاث حدود: نفي A مع B و C، و A مع نفي B و C، و A و B مع نفي C، ثم OR يجمعهم إلى OUT"
    >
      <title>توصيل Y = ¬A·B·C + A·¬B·C + A·B·¬C</title>
      <FlowDefs uid={uid} types={['NOT', 'AND', 'OR']} />
      {/* A → NOT و تفرع للحدّين 2 و 3 */}
      <path className="wire" d="M96 48 H150" />
      <path className="wire" d="M130 48 V190 H320" />
      <path className="wire" d="M130 48 V318 H320" />
      {/* B → NOT و تفرع للحدّين 1 و 3 */}
      <path className="wire" d="M96 200 H150" />
      <path className="wire" d="M130 200 V88 H320" />
      <path className="wire" d="M130 200 V346 H320" />
      {/* C → NOT و تفرع للحدّين 1 و 2 */}
      <path className="wire" d="M96 352 H150" />
      <path className="wire" d="M130 352 V118 H480" />
      <path className="wire" d="M130 352 V238 H480" />
      {/* مخارج NOT → أول AND */}
      <path className="wire" d="M274 48 H320" />
      <path className="wire" d="M274 200 H320" />
      <path className="wire" d="M274 352 H450 V374 H480" />
      {/* أول AND → تاني AND */}
      <path className="wire" d="M444 68 H480" />
      <path className="wire" d="M444 210 H480" />
      <path className="wire" d="M444 332 H480" />
      {/* الحدود → OR متسلسل ثم OUT */}
      <path className="wire" d="M604 90 H640 V130 H680" />
      <path className="wire" d="M604 210 H640 V170 H680" />
      <path className="wire" d="M804 150 H820 V250 H680" />
      <path className="wire" d="M604 350 H640 V290 H680" />
      <path className="wire" d="M804 270 H840" />
      <circle className="joint" cx="130" cy="48" r="3.5" />
      <circle className="joint" cx="130" cy="200" r="3.5" />
      <circle className="joint" cx="130" cy="352" r="3.5" />
      <circle className="joint" cx="820" cy="150" r="3.5" />
      <IoBox x="20" y="28" w="76" h="40" label="A" />
      <IoBox x="20" y="180" w="76" h="40" label="B" />
      <IoBox x="20" y="332" w="76" h="40" label="C" />
      <FlowGate type="NOT" x={150} y={20} w={124} h={56} uid={uid} pins={[48]} />
      <FlowGate type="NOT" x={150} y={172} w={124} h={56} uid={uid} pins={[200]} />
      <FlowGate type="NOT" x={150} y={324} w={124} h={56} uid={uid} pins={[352]} />
      {/* ¬A·B ثم ·C */}
      <FlowGate type="AND" x={320} y={36} w={124} h={64} uid={uid} pins={[48, 88]} />
      <FlowGate type="AND" x={480} y={58} w={124} h={64} uid={uid} pins={[68, 118]} />
      {/* A·¬B ثم ·C */}
      <FlowGate type="AND" x={320} y={178} w={124} h={64} uid={uid} pins={[190, 210]} />
      <FlowGate type="AND" x={480} y={178} w={124} h={64} uid={uid} pins={[210, 238]} />
      {/* A·B ثم ·¬C */}
      <FlowGate type="AND" x={320} y={300} w={124} h={64} uid={uid} pins={[318, 346]} />
      <FlowGate type="AND" x={480} y={318} w={124} h={64} uid={uid} pins={[332, 374]} />
      <FlowGate type="OR" x={680} y={118} w={124} h={64} uid={uid} pins={[130, 170]} />
      <FlowGate type="OR" x={680} y={238} w={124} h={64} uid={uid} pins={[250, 290]} />
      <IoBox x="840" y="250" w="70" h="40" label="OUT" out />
    </svg>
  )
}

function IntermediateExample({ editedIds, onShow, titleOverrides }) {
  const example = withTitleOverride(
    EXAMPLES.find((item) => item.intermediate),
    titleOverrides,
  )
  const rows = [
    [0, 0, 1, 0, 1],
    [0, 1, 1, 0, 1],
    [1, 0, 0, 0, 0],
    [1, 1, 0, 1, 1],
  ]
  if (!example) return null

  return (
    <section className="example-lesson" id={`example-${example.id}`}>
      <div className="example-kicker">{example.kicker}</div>
      <h2 className="example-title" dir="ltr">
        <BoolText text={example.title} />
      </h2>
      <p>
        من الملف: جدول بأعمدة وسيطة. العمود <b dir="ltr"><BoolText text="¬A" /></b> نفي A، و AB حاصل
        AND، و Y ناتج OR بين <b dir="ltr"><BoolText text="¬A" /></b> و AB (ويكافئ{' '}
        <b dir="ltr">
          <BoolText text="¬A" /> + B
        </b>
        ).
      </p>
      <IntermediateFlow />
      <ol className="steps">
        {example.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <CaseTable
        headers={['A', 'B', '¬A', 'AB', 'Y']}
        rows={rows}
        why={['¬A = 1', '¬A = 1', 'الاتنين 0', 'AB = 1']}
        current={3}
      />
      <Formula text={example.formula} />
      <ul className="symbol-list">
        {example.symbols.map((symbol) => (
          <li key={symbol.expr}>
            <b dir="ltr">
              <BoolText text={symbol.expr} />
            </b>{' '}
            {symbol.text}
          </li>
        ))}
      </ul>
      <p className="small muted">اضغط «أظهر المثال» عشان تفتح الدائرة جاهزة على اللوحة وتعدّل عليها.</p>
      <ShowButton example={example} keptEdits={editedIds[example.id]} onShow={onShow} />
    </section>
  )
}

function ThreeInputGates({ editedIds, onShow, titleOverrides }) {
  const andRows = [
    [0, 0, 0, 0],
    [0, 0, 1, 0],
    [0, 1, 0, 0],
    [0, 1, 1, 0],
    [1, 0, 0, 0],
    [1, 0, 1, 0],
    [1, 1, 0, 0],
    [1, 1, 1, 1],
  ]
  const orRows = [
    [0, 0, 0, 0],
    [0, 0, 1, 1],
    [0, 1, 0, 1],
    [0, 1, 1, 1],
    [1, 0, 0, 1],
    [1, 0, 1, 1],
    [1, 1, 0, 1],
    [1, 1, 1, 1],
  ]
  const items = EXAMPLES.filter((example) => example.threeInput).map((example) =>
    withTitleOverride(example, titleOverrides),
  )

  return (
    <>
      <section className="example-lesson" id="example-three-inputs">
        <div className="example-kicker">توسيع</div>
        <h2 className="example-title">بوابات بـ 3 مدخلات</h2>
        <p>
          AND بثلاث مدخلات بتطلع 1 بس لما A و B و C كلهم 1. OR بثلاث مدخلات بتطلع 1 لو أي مدخل فيهم 1.
          المعادلات: <b dir="ltr">Y = A·B·C</b> و <b dir="ltr">Y = A+B+C</b>. على اللوحة بنبنيها من بوابتين
          ثنائيتين متسلسلتين — كل مثال تحتيه زرار يفتح الدائرة جاهزة.
        </p>
        <div className="split-tables">
          <div>
            <h3>AND ثلاثي</h3>
            <CaseTable
              headers={['A', 'B', 'C', 'Y']}
              rows={andRows}
              why={andRows.map((row) => (row[3] ? 'الكل 1' : 'فيه 0'))}
              current={7}
            />
          </div>
          <div>
            <h3>OR ثلاثي</h3>
            <CaseTable
              headers={['A', 'B', 'C', 'Y']}
              rows={orRows}
              why={orRows.map((row) => (row[3] ? 'فيه 1' : 'الكل 0'))}
              current={0}
            />
          </div>
        </div>
      </section>
      {items.map((example) => (
        <PdfCircuitExample
          key={example.id}
          example={example}
          keptEdits={editedIds[example.id]}
          onShow={onShow}
        />
      ))}
    </>
  )
}

function PdfCircuitExample({ example, keptEdits, onShow }) {
  return (
    <section className="example-lesson" id={`example-${example.id}`}>
      <div className="example-kicker">{example.kicker}</div>
      <h2 className="example-title">{example.title}</h2>
      <p>{example.lead}</p>
      {example.threeInput && example.flowGate ? <ThreeInputFlow gate={example.flowGate} /> : null}
      {example.id === 'expr-fx' ? <ExprFxFlow /> : null}
      {example.id === 'expr-f2' ? <ExprF2Flow /> : null}
      {example.id === 'expr-ab-cde' ? <ExprAbCdeFlow /> : null}
      {example.id === 'expr-sop' ? <ExprSopFlow /> : null}
      <ol className="steps">
        {example.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <Formula text={example.formula} />
      <ul className="symbol-list">
        {example.symbols.map((symbol) => (
          <li key={symbol.expr}>
            <b dir="ltr">
              <BoolText text={symbol.expr} />
            </b>{' '}
            {symbol.text}
          </li>
        ))}
      </ul>
      <p className="small muted">اضغط «أظهر المثال» عشان تفتح الدائرة جاهزة على اللوحة وتعدّل عليها.</p>
      <ShowButton example={example} keptEdits={keptEdits} onShow={onShow} />
    </section>
  )
}

function CircuitExercises({ editedIds, onShow, titleOverrides }) {
  const items = EXAMPLES.filter((example) => example.pdfCircuit).map((example) =>
    withTitleOverride(example, titleOverrides),
  )

  return (
    <>
      <section className="lesson-block">
        <h2>تمارين رسم من الملف — على اللوحة</h2>
        <p>
          المعادلات دي من السلايدات. كل واحدة ليها دائرة جاهزة تقدر تفتحها وتجرّب المدخلات بنفسك.
        </p>
      </section>
      {items.map((example) => (
        <PdfCircuitExample
          key={example.id}
          example={example}
          keptEdits={editedIds[example.id]}
          onShow={onShow}
        />
      ))}
    </>
  )
}

function Applications() {
  return (
    <section className="example-lesson">
      <div className="example-kicker">من الواقع</div>
      <h2 className="example-title">تطبيقات حقيقية</h2>
      <div className="gate-grid">
        <div className="gate-card">
          <h3>NOT</h3>
          <p>نور بيشتغل لما المفتاح يكون مقفول (عكس الإشارة).</p>
        </div>
        <div className="gate-card">
          <h3>AND</h3>
          <p>باب أمن بيفتح بس لو الكود صح والكارت صالح معًا.</p>
        </div>
        <div className="gate-card">
          <h3>OR</h3>
          <p>إنذار بيرن لو أي حساس من اتنين اتشغّل.</p>
        </div>
      </div>
    </section>
  )
}

export default function Lesson({ onShow, editedIds, hint, titleOverrides = {} }) {
  return (
    <article className="lesson">
      <Intro />

      <section className="lesson-block">
        <h2>ستة أمثلة تفاعلية، كل واحد لوحده</h2>
        <p>
          كل مثال تحته شرحه الكامل وزرار <b>أظهر المثال</b>. اللوحة اللي بتفتح خاصة بالمثال ده، وتقدر تعدّل عليها.
          لو رجعت وفتحت مثال تاني، الأول يفضل زي ما سابته.
        </p>
        {hint ? <p className="hint">اختار المثال واضغط «أظهر المثال» بتاعه، وبعدين عدّل على لوحته.</p> : null}
      </section>

      {EXAMPLES.filter((example) => !example.pdfCircuit && !example.threeInput && !example.intermediate).map(
        (example) => {
          const resolved = withTitleOverride(example, titleOverrides)
          return example.compound ? (
            <CompoundExample key={example.id} example={resolved} keptEdits={editedIds[example.id]} onShow={onShow} />
          ) : (
            <SimpleExample key={example.id} example={resolved} keptEdits={editedIds[example.id]} onShow={onShow} />
          )
        },
      )}

      <ThreeInputGates editedIds={editedIds} onShow={onShow} titleOverrides={titleOverrides} />
      <IntermediateExample editedIds={editedIds} onShow={onShow} titleOverrides={titleOverrides} />
      <CircuitExercises editedIds={editedIds} onShow={onShow} titleOverrides={titleOverrides} />
      <Applications />

      <section className="section-banner">
        <p className="section-banner-kicker">1-45</p>
        <h2>Let’s Review</h2>
        <p className="muted">راجع البوابات قبل أسئلة الملف.</p>
      </section>

      <Quiz title="مراجعة البوابات المنطقية" items={GATES_QUIZ} />

      <section className="section-banner thank-you">
        <p className="section-banner-kicker">1-49</p>
        <h2>Thank You</h2>
        <p className="muted">خلصت منهج الأسبوع: أنظمة العد + البوابات المنطقية.</p>
      </section>
    </article>
  )
}
