import { TYPES } from '../logic'

function MiniTable({ type }) {
  const spec = TYPES[type]
  const rows = []
  for (let mask = 0; mask < 1 << spec.n; mask++) {
    const bits = []
    for (let index = 0; index < spec.n; index++) {
      bits.push((mask >> (spec.n - 1 - index)) & 1)
    }
    rows.push({ bits, out: spec.fn(bits) })
  }

  return (
    <table className="mini">
      <thead>
        <tr>
          {spec.n === 2 ? (
            <>
              <th>A</th>
              <th>B</th>
            </>
          ) : (
            <th>A</th>
          )}
          <th>OUT</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.bits.join('')}>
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

export function LiveLine({ node, value }) {
  if (node.type === 'INPUT') {
    return (
      <p className="live">
        القيمة الحالية: <b>{node.value}</b> (اضغط عشان تغيّرها)
      </p>
    )
  }

  return (
    <p className="live">
      {node.type === 'OUT' ? 'الناتج النهائي' : 'الخرج الآن'}: <b>{value}</b>
    </p>
  )
}

export default function GateDetails({ type, children }) {
  const spec = TYPES[type]
  const showTable = spec.fn && spec.n >= 1 && spec.n <= 2 && type !== 'OUT'

  return (
    <>
      <div className="tt-title">
        {spec.name}
        {spec.sub ? <span className="tt-sub"> ({spec.sub})</span> : null}
      </div>
      <p>{spec.desc}</p>
      {showTable ? <MiniTable type={type} /> : null}
      {children}
    </>
  )
}
