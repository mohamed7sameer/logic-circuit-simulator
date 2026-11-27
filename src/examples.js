import { buildCircuit } from './logic'

function chain(gate, aValue, bValue) {
  return buildCircuit((make) => {
    const a = make('INPUT', 40, 80, aValue)
    const b = make('INPUT', 40, 300, bValue)
    const mid = make(gate, 300, 168)
    const out = make('OUT', 560, 176)
    mid.ins = [a.id, b.id]
    out.ins = [mid.id]
  })
}

export const EXAMPLES = [
  {
    id: 'not',
    kicker: 'مثال 1',
    title: 'بوابة NOT: عكس الإشارة',
    formula: 'Ā = OUT',
    summary: 'بتقلب المدخل. 0 يبقى 1، و 1 يبقى 0.',
    openMessage: 'مثال NOT اتحمّل. اضغط A وشوف الخرج بينقلب.',
    lead: 'مدخل واحد اسمه A. الإشارة بتعدي على بوابة NOT، والناتج يطلع على OUT. مفيش مدخل تاني في المثال ده.',
    steps: ['وصّل A بمدخل NOT.', 'وصّل خرج NOT بمكون OUT.'],
    symbols: [{ expr: 'Ā', text: 'يعني عكس قيمة A.' }],
    flow: { inputs: ['A'], gate: 'NOT', gateClass: 'not' },
    headers: ['A', 'OUT'],
    rows: [
      [0, 1],
      [1, 0],
    ],
    why: ['المدخل 0، فالخرج 1', 'المدخل 1، فالخرج 0'],
    current: 1,
    conclusion: 'المثال بيفتح و A = 1، فالخرج 0. اضغط A هتلاقي الخرج بقى 1.',
  },
  {
    id: 'and',
    kicker: 'مثال 2',
    title: 'بوابة AND: الاتنين لازم 1',
    formula: 'A · B = OUT',
    summary: 'الخرج 1 بس لما A و B الاتنين 1.',
    openMessage: 'مثال AND اتحمّل. الخرج يبقى 1 بس لما A و B الاتنين 1.',
    lead: 'مدخلين A و B بيتوصلوا ببوابة AND، وخرجها هو OUT.',
    steps: ['وصّل A و B بمدخلي AND.', 'وصّل خرج AND بمكون OUT.'],
    symbols: [{ expr: 'A · B', text: 'يعني AND: الناتج 1 بس لو الاتنين 1.' }],
    flow: { inputs: ['A', 'B'], gate: 'AND', gateClass: 'and' },
    headers: ['A', 'B', 'OUT'],
    rows: [
      [0, 0, 0],
      [0, 1, 0],
      [1, 0, 0],
      [1, 1, 1],
    ],
    why: ['فيه 0، فالخرج 0', 'B بس اللي 1', 'A بس اللي 1', 'الاتنين 1، فالخرج 1'],
    current: 2,
    conclusion: 'المثال بيفتح و A = 1 و B = 0، فالخرج 0. خلّي B يبقى 1 كمان عشان الخرج يتحول لـ 1.',
  },
  {
    id: 'or',
    kicker: 'مثال 3',
    title: 'بوابة OR: واحد يكفي',
    formula: 'A + B = OUT',
    summary: 'الخرج 1 لو مدخل واحد على الأقل 1، وبيبقى 0 بس لما الاتنين 0.',
    openMessage: 'مثال OR اتحمّل. A و B الاتنين 0، فالخرج 0. قلب أي مدخل.',
    lead: 'نفس المدخلين A و B، بس البوابة OR. علامة + هنا معناها «أو»، ومش جمع حسابي.',
    steps: ['وصّل A و B بمدخلي OR.', 'وصّل خرج OR بمكون OUT.'],
    symbols: [{ expr: 'A + B', text: 'يعني OR: واحد على الأقل بقيمة 1 يخلّي الخرج 1.' }],
    flow: { inputs: ['A', 'B'], gate: 'OR', gateClass: 'or' },
    headers: ['A', 'B', 'OUT'],
    rows: [
      [0, 0, 0],
      [0, 1, 1],
      [1, 0, 1],
      [1, 1, 1],
    ],
    why: ['الاتنين 0، فالخرج 0', 'B يكفي', 'A يكفي', 'الاتنين 1، فالخرج برضه 1'],
    current: 0,
    conclusion: 'المثال بيفتح والاتنين 0، فالخرج 0. اضغط A أو B وهتشوف الخرج يبقى 1.',
  },
  {
    id: 'nand',
    kicker: 'مثال 4',
    title: 'بوابة NAND: ليس-و',
    formula: '¬(A · B) = OUT',
    summary: 'AND وبعدين عكس. الخرج 0 في حالة واحدة: لما A و B الاتنين 1.',
    openMessage: 'مثال NAND اتحمّل. A و B الاتنين 1، فالخرج 0. غيّر أي واحد.',
    lead: 'NAND زي AND، وبعدين الإشارة بتتقلب. عشان كده جدولها عكس جدول AND.',
    steps: ['وصّل A و B بمدخلي NAND.', 'وصّل خرج NAND بمكون OUT.'],
    symbols: [{ expr: '¬(A · B)', text: 'يعني اعمل AND، وبعدين اعكس الناتج.' }],
    flow: { inputs: ['A', 'B'], gate: 'NAND', gateClass: 'nand' },
    headers: ['A', 'B', 'OUT'],
    rows: [
      [0, 0, 1],
      [0, 1, 1],
      [1, 0, 1],
      [1, 1, 0],
    ],
    why: ['مش الاتنين 1', 'مش الاتنين 1', 'مش الاتنين 1', 'الاتنين 1، فالخرج 0'],
    current: 3,
    conclusion: 'المثال بيفتح و A = 1 و B = 1، فالخرج 0. أي تغيير في مدخل واحد يرجّع الخرج لـ 1.',
  },
  {
    id: 'xor',
    kicker: 'مثال 5',
    title: 'بوابة XOR: إما-أو',
    formula: 'A ⊕ B = OUT',
    summary: 'الخرج 1 لما A و B مختلفين، و 0 لما يكونوا زي بعض.',
    openMessage: 'مثال XOR اتحمّل. A و B مختلفين، فالخرج 1.',
    lead: 'XOR بتقارن المدخلين. لو واحد بس فيهم 1، الخرج 1. لو الاتنين زي بعض، الخرج 0.',
    steps: ['وصّل A و B بمدخلي XOR.', 'وصّل خرج XOR بمكون OUT.'],
    symbols: [{ expr: 'A ⊕ B', text: 'يعني XOR: الناتج 1 لو القيمتين مختلفتين.' }],
    flow: { inputs: ['A', 'B'], gate: 'XOR', gateClass: 'xor' },
    headers: ['A', 'B', 'OUT'],
    rows: [
      [0, 0, 0],
      [0, 1, 1],
      [1, 0, 1],
      [1, 1, 0],
    ],
    why: ['متشابهين', 'مختلفين', 'مختلفين', 'متشابهين'],
    current: 2,
    conclusion: 'المثال بيفتح و A = 1 و B = 0، فالخرج 1. خلّيهم زي بعض وهتشوف الخرج يبقى 0.',
  },
  {
    id: 'compound',
    kicker: 'مثال 6',
    title: 'دائرة مركّبة: NAND و XOR ثم OR',
    formula: '¬(A · B) + (A ⊕ B) = OUT',
    summary: 'NAND بتطلع 0 بس لما A و B الاتنين 1. XOR بتطلع 1 لما يختلفوا. الـ OR بيجمع النتيجتين، فالمخرج يبقى 0 بس لما A=1 و B=1.',
    openMessage: 'المثال المركّب اتحمّل. جرّب تغيّر قيمة A و B وشوف الخرج بيتغير ازاي.',
    compound: true,
  },
  {
    id: 'expr-na-ab',
    kicker: 'مثال مركّب بسيط',
    title: 'Y = Ā + (A·B)',
    formula: 'Ā + A·B = Y',
    summary: 'NOT على A، وAND بين A و B، وبعدين OR يجمع النتيجتين. يكافئ Ā + B.',
    openMessage: 'مثال Ā + A·B اتحمّل. A=1 و B=1، فالخرج 1. جرّب تقلّب A.',
    intermediate: true,
    lead: 'من الملف: جدول بأعمدة وسيطة. العمود Ā نفي A، و AB حاصل AND، و Y ناتج OR بين Ā و AB (ويكافئ Ā + B).',
    steps: [
      'وصّل A ببوابة NOT.',
      'وصّل A و B بمدخلَي AND.',
      'وصّل خرج NOT وخرج AND بمدخلَي OR.',
      'وصّل خرج OR بمكون OUT.',
    ],
    symbols: [
      { expr: 'Ā', text: 'نفي المدخل A.' },
      { expr: 'A·B', text: 'حاصل AND بين A و B.' },
      { expr: '+', text: 'هنا معناها OR بين الحدّين.' },
    ],
  },
  {
    id: 'and-3',
    kicker: 'توسيع · AND',
    title: 'AND بثلاث مدخلات: A · B · C',
    formula: 'A · B · C = OUT',
    summary: 'الخرج 1 بس لما A و B و C كلهم 1. على اللوحة: AND لـ A و B، وبعدين AND الناتج مع C.',
    openMessage: 'AND ثلاثي اتحمّل. A و B و C كلهم 1، فالخرج 1. غيّر أي مدخل لـ 0.',
    threeInput: true,
    flowGate: 'AND',
    lead: 'البوابة على اللوحة ثنائية المدخل، فبنبني AND ثلاثي من بوابتين: الأولى تجمع A و B، والتانية تدخل الناتج مع C.',
    steps: [
      'وصّل A و B بمدخلَي AND الأولى.',
      'وصّل خرج AND الأولى مع C بمدخلَي AND التانية.',
      'وصّل خرج AND التانية بمكون OUT.',
    ],
    symbols: [
      { expr: 'A · B', text: 'الخطوة الأولى: AND ثنائي.' },
      { expr: '(A · B) · C', text: 'نفس AND ثلاثي المدخلات.' },
    ],
  },
  {
    id: 'or-3',
    kicker: 'توسيع · OR',
    title: 'OR بثلاث مدخلات: A + B + C',
    formula: 'A + B + C = OUT',
    summary: 'الخرج 1 لو أي مدخل من التلاتة 1. على اللوحة: OR لـ A و B، وبعدين OR الناتج مع C.',
    openMessage: 'OR ثلاثي اتحمّل. A و B و C كلهم 0، فالخرج 0. قلب أي مدخل لـ 1.',
    threeInput: true,
    flowGate: 'OR',
    lead: 'نفس الفكرة مع OR: بوابة تجمع A و B، وبوابة تانية تجمع الناتج مع C — وده يكافئ OR بثلاث مدخلات.',
    steps: [
      'وصّل A و B بمدخلَي OR الأولى.',
      'وصّل خرج OR الأولى مع C بمدخلَي OR التانية.',
      'وصّل خرج OR التانية بمكون OUT.',
    ],
    symbols: [
      { expr: 'A + B', text: 'الخطوة الأولى: OR ثنائي.' },
      { expr: '(A + B) + C', text: 'نفس OR ثلاثي المدخلات.' },
    ],
  },
  {
    id: 'expr-fx',
    kicker: 'تمرين ملف 1',
    title: 'F = x + ȳz',
    formula: 'F = x + ȳ·z',
    summary: 'NOT على y، AND مع z، وبعدين OR مع x.',
    openMessage: 'دائرة F = x + ȳz اتحمّلت. غيّر x و y و z وشوف الخرج.',
    pdfCircuit: true,
    lead: 'ثلاث مدخلات: x و y و z. بننفي y، وندخلها مع z على AND، والناتج مع x على OR.',
    steps: ['وصّل y ببوابة NOT.', 'وصّل خرج NOT مع z بمدخلَي AND.', 'وصّل x وخرج AND بمدخلَي OR.', 'وصّل خرج OR بمكون OUT.'],
    symbols: [
      { expr: 'ȳ', text: 'نفي المدخل y.' },
      { expr: 'ȳ · z', text: 'AND بين النفي و z.' },
      { expr: 'x + …', text: 'OR مع x يعطي F.' },
    ],
  },
  {
    id: 'expr-f2',
    kicker: 'تمرين ملف 2',
    title: 'F = xȳ + x̅z',
    formula: 'F = x·ȳ + x̅·z',
    summary: 'حدّين: x مع نفي y، ونفي x مع z، وبعدين OR.',
    openMessage: 'دائرة F = xȳ + x̅z اتحمّلت. جرّب التركيبات.',
    pdfCircuit: true,
    lead: 'نفس المدخلات x و y و z. كل حد AND لوحده، والحدّين يدخلوا على OR.',
    steps: [
      'NOT على y، وAND مع x → الحد الأول.',
      'NOT على x، وAND مع z → الحد الثاني.',
      'OR بين الحدّين، وبعدين OUT.',
    ],
    symbols: [
      { expr: 'x·ȳ', text: 'الحد الأول.' },
      { expr: 'x̅·z', text: 'الحد الثاني.' },
      { expr: '+', text: 'هنا معناها OR.' },
    ],
  },
  {
    id: 'expr-ab-cde',
    kicker: 'تمرين ملف 3',
    title: 'Y = AB + CDE',
    formula: 'Y = A·B + C·D·E',
    summary: 'AND لـ AB، وسلسلة AND لـ CDE، وبعدين OR.',
    openMessage: 'دائرة Y = AB + CDE اتحمّلت. خمس مدخلات على اللوحة.',
    pdfCircuit: true,
    lead: 'خمس مدخلات A…E. الحد الأول AND ثنائي، والحد التاني AND ثلاثي متبني من بوابتين AND، وبعدين OR.',
    steps: [
      'AND بين A و B.',
      'AND بين C و D، وبعدين AND الناتج مع E.',
      'OR بين AB و CDE، ثم OUT.',
    ],
    symbols: [
      { expr: 'A·B', text: 'الحد الأول.' },
      { expr: 'C·D·E', text: 'الحد الثاني (AND متسلسل).' },
      { expr: '+', text: 'OR بين الحدّين.' },
    ],
  },
  {
    id: 'expr-sop',
    kicker: 'تمرين ملف 4',
    title: 'Y = ĀBC + AB̅C + ABC̅',
    formula: 'Y = ĀBC + AB̅C + ABC̅',
    summary: 'ثلاث حدود SOP: في كل حد نفي لمدخل مختلف، وبعدين OR.',
    openMessage: 'دائرة الـ SOP اتحمّلت. كل حد بيلغي مدخل مختلف.',
    pdfCircuit: true,
    lead: 'A و B و C. كل حد من الحدود التلاتة فيه نفي لواحد منهم، وAND للثلاث، وبعدين OR يجمع الحدود.',
    steps: [
      'NOT على A و B و C.',
      'ثلاث سلاسل AND: ĀBC ، AB̅C ، ABC̅.',
      'OR يجمع خرج السلاسل، ثم OUT.',
    ],
    symbols: [
      { expr: 'ĀBC', text: 'الحد الأول.' },
      { expr: 'AB̅C', text: 'الحد الثاني.' },
      { expr: 'ABC̅', text: 'الحد الثالث.' },
    ],
  },
]

export function exampleById(id) {
  return EXAMPLES.find((example) => example.id === id) ?? null
}

export function createExample(id) {
  if (id === 'not') {
    return buildCircuit((make) => {
      const a = make('INPUT', 80, 220, 1)
      const gate = make('NOT', 300, 216)
      const out = make('OUT', 560, 220)
      gate.ins = [a.id]
      out.ins = [gate.id]
    })
  }
  if (id === 'and') return chain('AND', 1, 0)
  if (id === 'or') return chain('OR', 0, 0)
  if (id === 'nand') return chain('NAND', 1, 1)
  if (id === 'xor') return chain('XOR', 1, 0)
  if (id === 'compound') {
    return buildCircuit((make) => {
      const a = make('INPUT', 40, 70, 1)
      const b = make('INPUT', 40, 300, 0)
      const nand = make('NAND', 250, 50)
      const xor = make('XOR', 250, 300)
      const or = make('OR', 440, 160)
      const out = make('OUT', 620, 176)
      nand.ins = [a.id, b.id]
      xor.ins = [a.id, b.id]
      or.ins = [nand.id, xor.id]
      out.ins = [or.id]
    })
  }
  if (id === 'expr-na-ab') {
    return buildCircuit((make) => {
      const a = make('INPUT', 40, 70, 1)
      const b = make('INPUT', 40, 300, 1)
      const notA = make('NOT', 220, 66)
      const and = make('AND', 220, 250)
      const or = make('OR', 440, 160)
      const out = make('OUT', 640, 176)
      notA.ins = [a.id]
      and.ins = [a.id, b.id]
      or.ins = [notA.id, and.id]
      out.ins = [or.id]
    })
  }
  if (id === 'and-3') {
    return buildCircuit((make) => {
      const a = make('INPUT', 30, 60, 1)
      const b = make('INPUT', 30, 220, 1)
      const c = make('INPUT', 30, 380, 1)
      const ab = make('AND', 250, 120)
      const abc = make('AND', 450, 240)
      const out = make('OUT', 640, 248)
      ab.ins = [a.id, b.id]
      abc.ins = [ab.id, c.id]
      out.ins = [abc.id]
    })
  }
  if (id === 'or-3') {
    return buildCircuit((make) => {
      const a = make('INPUT', 30, 60, 0)
      const b = make('INPUT', 30, 220, 0)
      const c = make('INPUT', 30, 380, 0)
      const ab = make('OR', 250, 120)
      const abc = make('OR', 450, 240)
      const out = make('OUT', 640, 248)
      ab.ins = [a.id, b.id]
      abc.ins = [ab.id, c.id]
      out.ins = [abc.id]
    })
  }
  if (id === 'expr-fx') {
    return buildCircuit((make) => {
      const x = make('INPUT', 30, 40, 1, 'x')
      const y = make('INPUT', 30, 200, 1, 'y')
      const z = make('INPUT', 30, 360, 1, 'z')
      const notY = make('NOT', 200, 196)
      const and = make('AND', 360, 260)
      const or = make('OR', 520, 120)
      const out = make('OUT', 660, 128)
      notY.ins = [y.id]
      and.ins = [notY.id, z.id]
      or.ins = [x.id, and.id]
      out.ins = [or.id]
    })
  }
  if (id === 'expr-f2') {
    return buildCircuit((make) => {
      const x = make('INPUT', 20, 40, 1, 'x')
      const y = make('INPUT', 20, 200, 0, 'y')
      const z = make('INPUT', 20, 380, 1, 'z')
      const notY = make('NOT', 160, 196)
      const notX = make('NOT', 160, 40)
      const and1 = make('AND', 320, 100)
      const and2 = make('AND', 320, 300)
      const or = make('OR', 500, 180)
      const out = make('OUT', 650, 188)
      notY.ins = [y.id]
      notX.ins = [x.id]
      and1.ins = [x.id, notY.id]
      and2.ins = [notX.id, z.id]
      or.ins = [and1.id, and2.id]
      out.ins = [or.id]
    })
  }
  if (id === 'expr-ab-cde') {
    return buildCircuit((make) => {
      const a = make('INPUT', 10, 20, 1, 'A')
      const b = make('INPUT', 10, 100, 1, 'B')
      const c = make('INPUT', 10, 220, 1, 'C')
      const d = make('INPUT', 10, 320, 1, 'D')
      const e = make('INPUT', 10, 420, 1, 'E')
      const ab = make('AND', 180, 40)
      const cd = make('AND', 180, 250)
      const cde = make('AND', 340, 320)
      const or = make('OR', 520, 160)
      const out = make('OUT', 660, 168)
      ab.ins = [a.id, b.id]
      cd.ins = [c.id, d.id]
      cde.ins = [cd.id, e.id]
      or.ins = [ab.id, cde.id]
      out.ins = [or.id]
    })
  }
  if (id === 'expr-sop') {
    return buildCircuit((make) => {
      const a = make('INPUT', 10, 30, 0, 'A')
      const b = make('INPUT', 10, 200, 1, 'B')
      const c = make('INPUT', 10, 380, 1, 'C')
      const notA = make('NOT', 130, 26)
      const notB = make('NOT', 130, 196)
      const notC = make('NOT', 130, 376)
      const t1a = make('AND', 280, 60)
      const t1 = make('AND', 420, 40)
      const t2a = make('AND', 280, 200)
      const t2 = make('AND', 420, 180)
      const t3a = make('AND', 280, 340)
      const t3 = make('AND', 420, 320)
      const or1 = make('OR', 560, 90)
      const or2 = make('OR', 560, 260)
      const out = make('OUT', 670, 268)
      notA.ins = [a.id]
      notB.ins = [b.id]
      notC.ins = [c.id]
      t1a.ins = [notA.id, b.id]
      t1.ins = [t1a.id, c.id]
      t2a.ins = [a.id, notB.id]
      t2.ins = [t2a.id, c.id]
      t3a.ins = [a.id, b.id]
      t3.ins = [t3a.id, notC.id]
      or1.ins = [t1.id, t2.id]
      or2.ins = [or1.id, t3.id]
      out.ins = [or2.id]
    })
  }
  return chain('AND', 1, 0)
}
