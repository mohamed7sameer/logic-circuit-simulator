export const BOARD_W = 760
export const BOARD_H = 520

export const TYPES = {
  AND: {
    name: 'بوابة AND',
    sub: 'و',
    n: 2,
    w: 120,
    h: 64,
    fn: (a) => a[0] & a[1],
    desc: 'الخرج يكون 1 بس لو كل المدخلات 1.',
  },
  OR: {
    name: 'بوابة OR',
    sub: 'أو',
    n: 2,
    w: 120,
    h: 64,
    fn: (a) => a[0] | a[1],
    desc: 'الخرج يكون 1 لو مدخل واحد على الأقل بقيمة 1.',
  },
  NOT: {
    name: 'بوابة NOT',
    sub: 'عكس',
    n: 1,
    w: 120,
    h: 64,
    fn: (a) => 1 - a[0],
    desc: 'بتقلب الإشارة: 1 يبقى 0 والعكس.',
  },
  NAND: {
    name: 'بوابة NAND',
    sub: 'ليس-و',
    n: 2,
    w: 120,
    h: 64,
    fn: (a) => 1 - (a[0] & a[1]),
    desc: 'AND متبوعة بـ NOT. الخرج يكون 0 بس لو كل المدخلات 1.',
  },
  XOR: {
    name: 'بوابة XOR',
    sub: 'إما-أو',
    n: 2,
    w: 120,
    h: 64,
    fn: (a) => a[0] ^ a[1],
    desc: 'الخرج يكون 1 لو المدخلين مختلفين. بتستخدم في الجمع الثنائي.',
  },
  INPUT: {
    name: 'مدخل',
    n: 0,
    w: 84,
    h: 56,
    desc: 'اضغط عليه عشان تغيّر قيمته بين 0 و 1.',
  },
  OUT: {
    name: 'مخرج',
    label: 'OUT',
    n: 1,
    w: 84,
    h: 56,
    fn: (a) => a[0],
    desc: 'المخرج النهائي للدائرة. القيمة اللي هنا هي نتيجة الدائرة كلها.',
  },
  GND: {
    name: 'ثابت 0 (GND)',
    label: 'GND',
    n: 0,
    w: 84,
    h: 56,
    fixed: 0,
    desc: 'ثابت 0 دايمًا. مفيد لو عايز تقفل مدخل على صفر.',
  },
  VCC: {
    name: 'ثابت 1 (VCC)',
    label: 'VCC',
    n: 0,
    w: 84,
    h: 56,
    fixed: 1,
    desc: 'ثابت 1 دايمًا.',
  },
}

export const PALETTE = [
  { type: 'AND', title: 'AND', hint: 'و', chip: 'AND' },
  { type: 'OR', title: 'OR', hint: 'أو', chip: 'OR' },
  { type: 'NOT', title: 'NOT', hint: 'عكس', chip: 'NOT' },
  { type: 'NAND', title: 'NAND', hint: 'ليس-و', chip: 'NAND' },
  { type: 'XOR', title: 'XOR', hint: 'إما-أو', chip: 'XOR' },
  { type: 'INPUT', title: 'مدخل', hint: '0 أو 1', chip: 'IN' },
  { type: 'VCC', title: 'ثابت 1', hint: 'دايمًا 1', chip: 'VCC' },
  { type: 'GND', title: 'ثابت 0', hint: 'دايمًا 0', chip: 'GND' },
  { type: 'OUT', title: 'مخرج', hint: 'نتيجة الدائرة', chip: 'OUT' },
]

export function inputLabel(nodes, node) {
  if (node.label) return node.label
  const inputs = nodes.filter((n) => n.type === 'INPUT')
  const index = inputs.findIndex((n) => n.id === node.id)
  return 'ABCDEF'[index] || 'X'
}

export function evaluate(nodes, overrides = null) {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const cache = new Map()

  function val(id, stack) {
    if (cache.has(id)) return cache.get(id)
    const node = byId.get(id)
    if (!node) return 0
    const spec = TYPES[node.type]
    let value = 0

    if (node.type === 'INPUT') {
      value = overrides?.has(id) ? overrides.get(id) : node.value
    } else if (spec.fixed !== undefined) {
      value = spec.fixed
    } else {
      const seen = stack || new Set()
      if (seen.has(id)) return 0
      seen.add(id)
      const inputs = node.ins.map((src) => (src == null ? 0 : val(src, seen)))
      seen.delete(id)
      value = spec.fn(inputs)
    }

    cache.set(id, value)
    return value
  }

  nodes.forEach((node) => val(node.id))
  return cache
}

export function dependsOn(nodes, fromId, targetId) {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const stack = [fromId]
  const seen = new Set()

  while (stack.length) {
    const current = stack.pop()
    if (current === targetId) return true
    if (seen.has(current)) continue
    seen.add(current)
    const node = byId.get(current)
    if (!node) continue
    node.ins.forEach((src) => {
      if (src != null) stack.push(src)
    })
  }

  return false
}

export function outPos(node) {
  const spec = TYPES[node.type]
  return { x: node.x + spec.w, y: node.y + spec.h / 2 }
}

export function inPos(node, index) {
  const spec = TYPES[node.type]
  return { x: node.x, y: node.y + (spec.h * (index + 1)) / (spec.n + 1) }
}

export function clampNodePosition(type, x, y, boardW = BOARD_W, boardH = BOARD_H) {
  const spec = TYPES[type]
  return {
    x: Math.max(0, Math.min(x, boardW - spec.w)),
    y: Math.max(0, Math.min(y, boardH - spec.h)),
  }
}

export function buildCircuit(builder) {
  let id = 0
  const nodes = []
  const make = (type, x, y, value = 0, label) => {
    const spec = TYPES[type]
    const node = { id: ++id, type, x, y, value, ins: Array(spec.n).fill(null) }
    if (label) node.label = label
    nodes.push(node)
    return node
  }
  builder(make)
  return { nodes, nextId: id }
}

export function buildTruthTable(nodes) {
  const inputs = nodes.filter((n) => n.type === 'INPUT')
  const outputs = nodes.filter((n) => n.type === 'OUT')
  if (!outputs.length) return { kind: 'no-out' }
  if (inputs.length > 4) return { kind: 'too-many' }
  if (inputs.length === 0) {
    const cache = evaluate(nodes)
    return { kind: 'constant', value: cache.get(outputs[0].id) ?? 0 }
  }

  const count = inputs.length
  const rows = []
  for (let mask = 0; mask < 1 << count; mask++) {
    const bits = inputs.map((_, index) => (mask >> (count - 1 - index)) & 1)
    const overrides = new Map(inputs.map((node, index) => [node.id, bits[index]]))
    const cache = evaluate(nodes, overrides)
    rows.push({
      bits,
      out: cache.get(outputs[0].id) ?? 0,
      current: bits.every((bit, index) => bit === inputs[index].value),
    })
  }

  return {
    kind: 'table',
    headers: inputs.map((node) => inputLabel(nodes, node)),
    rows,
  }
}
