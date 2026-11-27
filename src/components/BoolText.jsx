const NEG_RE = /¬\(([^)]+)\)|¬([A-Za-z])/g

/** Renders Boolean text with overlines instead of ¬ prefix. */
export default function BoolText({ text }) {
  if (text == null || text === '') return null

  const nodes = []
  let last = 0
  let key = 0
  const re = new RegExp(NEG_RE.source, 'g')
  let match

  while ((match = re.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    nodes.push(
      <span key={key++} className="bool-ov">
        {match[1] ?? match[2]}
      </span>,
    )
    last = match.index + match[0].length
  }

  if (last < text.length) nodes.push(text.slice(last))
  return <>{nodes}</>
}

export function Formula({ text }) {
  return (
    <div className="formula" dir="ltr">
      <BoolText text={text} />
    </div>
  )
}
