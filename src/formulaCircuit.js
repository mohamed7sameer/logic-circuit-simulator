import { BOARD_H, BOARD_W, TYPES, buildCircuit } from './logic'

const OUT_NAMES = new Set(['OUT', 'Y', 'F', 'Z', 'X'])

const PRECOMPOSED_NOT = {
  Ā: 'A',
  ā: 'a',
  Ē: 'E',
  ē: 'e',
  Ī: 'I',
  ī: 'i',
  Ō: 'O',
  ō: 'o',
  Ū: 'U',
  ū: 'u',
  Ȳ: 'Y',
  ȳ: 'y',
}

const LETTER_TO_OVERLINE = {
  A: 'Ā',
  a: 'ā',
  E: 'Ē',
  e: 'ē',
  I: 'Ī',
  i: 'ī',
  O: 'Ō',
  o: 'ō',
  U: 'Ū',
  u: 'ū',
  Y: 'Ȳ',
  y: 'ȳ',
}

/** ¬A / !A / ~A → Ā (or letter + combining overline). Keeps ¬(...) groups. */
export function toOverlineFormula(raw) {
  return String(raw ?? '').replace(/[¬!~]([A-Za-z])/g, (_, letter) => overlineLetter(letter))
}

export function overlineLetter(letter) {
  return LETTER_TO_OVERLINE[letter] || `${letter}\u0305`
}

function normalizeFormula(raw) {
  let s = String(raw ?? '')
  s = s.replace(/[\u00AC~!]/g, '¬')
  s = s.replace(/[·•⋅✕×*＆&]/g, '·')
  s = s.replace(/[∨｜|]/g, '+')
  s = s.replace(/[⊕⊻^]/g, '⊕')
  s = s.replace(/[\u0304\u0305]/g, '\u0305')

  let out = ''
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (PRECOMPOSED_NOT[ch]) {
      out += `¬${PRECOMPOSED_NOT[ch]}`
      continue
    }
    if (/[A-Za-z]/.test(ch) && s[i + 1] === '\u0305') {
      out += `¬${ch}`
      i += 1
      continue
    }
    if (ch === '\u0305') continue
    out += ch
  }

  return out.replace(/\s+/g, '')
}

function extractExpr(normalized) {
  const eq = normalized.indexOf('=')
  if (eq < 0) return normalized
  const lhs = normalized.slice(0, eq)
  const rhs = normalized.slice(eq + 1)
  if (OUT_NAMES.has(lhs.toUpperCase()) && rhs) return rhs
  if (OUT_NAMES.has(rhs.toUpperCase()) && lhs) return lhs
  return rhs || lhs
}

function tokenize(expr) {
  const tokens = []
  let i = 0
  while (i < expr.length) {
    const ch = expr[i]
    if (ch === '(' || ch === ')' || ch === '¬' || ch === '·' || ch === '+' || ch === '⊕') {
      tokens.push(ch)
      i += 1
      continue
    }
    // Single-letter vars (A, B, x…) — adjacent letters mean AND (ĀBC → ¬A·B·C).
    if (/[A-Za-z]/.test(ch)) {
      tokens.push({ type: 'var', name: ch })
      i += 1
      continue
    }
    throw new Error(`رمز غير مفهوم: ${ch}`)
  }
  return tokens
}

function parseTokens(tokens) {
  let i = 0

  function peek() {
    return tokens[i]
  }

  function take() {
    return tokens[i++]
  }

  function parseOr() {
    let node = parseXor()
    while (peek() === '+') {
      take()
      node = { type: 'or', args: flatten('or', node, parseXor()) }
    }
    return node
  }

  function parseXor() {
    let node = parseAnd()
    while (peek() === '⊕') {
      take()
      node = { type: 'xor', args: flatten('xor', node, parseAnd()) }
    }
    return node
  }

  function parseAnd() {
    let node = parseNot()
    while (true) {
      const next = peek()
      if (next === '·') {
        take()
        node = { type: 'and', args: flatten('and', node, parseNot()) }
        continue
      }
      if (next === '¬' || next === '(' || (next && next.type === 'var')) {
        node = { type: 'and', args: flatten('and', node, parseNot()) }
        continue
      }
      break
    }
    return node
  }

  function parseNot() {
    if (peek() === '¬') {
      take()
      return { type: 'not', arg: parseNot() }
    }
    return parsePrimary()
  }

  function parsePrimary() {
    const next = peek()
    if (next === '(') {
      take()
      const inner = parseOr()
      if (peek() !== ')') throw new Error('قوس قفل ناقص')
      take()
      return inner
    }
    if (next && next.type === 'var') {
      take()
      return { type: 'var', name: next.name }
    }
    throw new Error('المعادلة ناقصة أو غير مكتملة')
  }

  if (!tokens.length) throw new Error('اكتب معادلة')
  const ast = parseOr()
  if (i < tokens.length) throw new Error('في زيادة في المعادلة')
  return ast
}

function flatten(type, left, right) {
  const args = []
  if (left.type === type) args.push(...left.args)
  else args.push(left)
  if (right.type === type) args.push(...right.args)
  else args.push(right)
  return args
}

function collectVars(node, into = new Set()) {
  if (node.type === 'var') {
    into.add(node.name)
    return into
  }
  if (node.type === 'not') return collectVars(node.arg, into)
  node.args.forEach((arg) => collectVars(arg, into))
  return into
}

function varRank(name) {
  const upper = name.toUpperCase()
  if (upper.length === 1 && upper >= 'A' && upper <= 'Z') return upper.charCodeAt(0)
  return 1000 + name.charCodeAt(0)
}

function compareVars(a, b) {
  return varRank(a) - varRank(b) || a.localeCompare(b)
}

function previousInputValues(nodes) {
  const map = new Map()
  if (!nodes) return map
  const inputs = nodes.filter((node) => node.type === 'INPUT')
  inputs.forEach((node, index) => {
    const label = node.label || 'ABCDEF'[index]
    if (label) map.set(label, node.value)
    map.set(label?.toUpperCase?.() ?? label, node.value)
    map.set(label?.toLowerCase?.() ?? label, node.value)
  })
  return map
}

function foldBinary(make, type, ids, x, yStart, yStep) {
  let current = ids[0]
  let y = yStart
  for (let i = 1; i < ids.length; i++) {
    const gate = make(type, x, y)
    gate.ins = [current, ids[i]]
    current = gate.id
    y += yStep
  }
  return current
}

function depthOf(node) {
  if (node.type === 'var') return 0
  if (node.type === 'not') return 1 + depthOf(node.arg)
  return 1 + Math.max(...node.args.map(depthOf))
}

/**
 * Parse a boolean heading/formula and build a board circuit.
 * Returns { ok:true, nodes, nextId } or { ok:false, error }.
 */
export function circuitFromFormula(raw, { previousNodes } = {}) {
  try {
    const normalized = normalizeFormula(raw)
    const expr = extractExpr(normalized)
    if (!expr) return { ok: false, error: 'اكتب الطرف اليمين للمعادلة.' }

    const ast = parseTokens(tokenize(expr))
    const vars = [...collectVars(ast)].sort(compareVars)
    if (!vars.length) return { ok: false, error: 'المعادلة مفيهاش مداخل.' }

    const prev = previousInputValues(previousNodes)
    const maxDepth = Math.max(1, depthOf(ast))
    const colW = Math.min(160, Math.floor((BOARD_W - 140) / (maxDepth + 1)))

    const built = buildCircuit((make) => {
      const inputs = new Map()
      vars.forEach((name, index) => {
        const y =
          vars.length === 1
            ? Math.round((BOARD_H - TYPES.INPUT.h) / 2)
            : Math.round(24 + (index * (BOARD_H - 80)) / Math.max(vars.length - 1, 1))
        const value = prev.has(name) ? prev.get(name) : prev.has(name.toUpperCase()) ? prev.get(name.toUpperCase()) : 1
        inputs.set(name, make('INPUT', 16, y, value ? 1 : 0, name))
      })

      let leafY = 0
      function nextLeafY(span) {
        const y = 40 + leafY * 56
        leafY += span
        return Math.min(y, BOARD_H - 80)
      }

      function emit(node, depth) {
        if (node.type === 'var') return inputs.get(node.name).id

        if (node.type === 'not' && node.arg.type === 'and' && node.arg.args.length === 2) {
          const left = emit(node.arg.args[0], depth + 1)
          const right = emit(node.arg.args[1], depth + 1)
          const x = 16 + (maxDepth - depth) * colW
          const gate = make('NAND', x, nextLeafY(1))
          gate.ins = [left, right]
          return gate.id
        }

        if (node.type === 'not') {
          const child = emit(node.arg, depth + 1)
          const x = 16 + (maxDepth - depth) * colW
          const gate = make('NOT', x, nextLeafY(1))
          gate.ins = [child]
          return gate.id
        }

        const childIds = node.args.map((arg) => emit(arg, depth + 1))
        const gateType = node.type === 'and' ? 'AND' : node.type === 'or' ? 'OR' : 'XOR'
        const x = 16 + (maxDepth - depth) * colW
        const y0 = nextLeafY(Math.max(1, childIds.length - 1))
        return foldBinary(make, gateType, childIds, x, y0, 48)
      }

      const resultId = emit(ast, 0)
      const out = make('OUT', BOARD_W - TYPES.OUT.w - 16, Math.round((BOARD_H - TYPES.OUT.h) / 2))
      out.ins = [resultId]
    })

    return { ok: true, ...built }
  } catch (error) {
    return { ok: false, error: error.message || 'المعادلة مش مفهومة.' }
  }
}

export function tryParseFormula(raw) {
  try {
    const normalized = normalizeFormula(raw)
    const expr = extractExpr(normalized)
    if (!expr) return { ok: false, error: 'اكتب الطرف اليمين للمعادلة.' }
    parseTokens(tokenize(expr))
    return { ok: true }
  } catch (error) {
    return { ok: false, error: error.message || 'المعادلة مش مفهومة.' }
  }
}
