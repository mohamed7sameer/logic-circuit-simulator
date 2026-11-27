import { useMemo, useState } from 'react'

export default function Quiz({ title, items }) {
  const [answers, setAnswers] = useState({})
  const [revealed, setRevealed] = useState(false)

  const score = useMemo(() => {
    if (!revealed) return null
    return items.reduce((sum, item) => {
      const picked = answers[item.id]
      if (item.type === 'tf') return sum + (picked === item.answer ? 1 : 0)
      return sum + (picked === item.answer ? 1 : 0)
    }, 0)
  }, [answers, items, revealed])

  function pick(id, value) {
    if (revealed) return
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }

  function reset() {
    setAnswers({})
    setRevealed(false)
  }

  return (
    <section className="example-lesson quiz-block" id="quiz">
      <div className="example-kicker">مراجعة</div>
      <h2 className="example-title">{title}</h2>
      <p className="muted">جاوب على الأسئلة، وبعدين اضغط «صحّح الإجابات».</p>

      <div className="quiz-list">
        {items.map((item, index) => {
          const picked = answers[item.id]
          const correct =
            revealed &&
            (item.type === 'tf' ? picked === item.answer : picked === item.answer)
          const wrong = revealed && picked !== undefined && !correct
          const missed = revealed && picked === undefined

          return (
            <div
              key={item.id}
              className={`quiz-item${correct ? ' ok' : ''}${wrong || missed ? ' bad' : ''}`}
            >
              <p className="quiz-q">
                <span className="quiz-num">{index + 1}.</span> {item.prompt}
              </p>

              {item.type === 'tf' ? (
                <div className="quiz-choices">
                  {[true, false].map((value) => (
                    <button
                      key={String(value)}
                      type="button"
                      className={`quiz-choice${picked === value ? ' selected' : ''}${
                        revealed && value === item.answer ? ' is-answer' : ''
                      }`}
                      onClick={() => pick(item.id, value)}
                    >
                      {value ? 'صح' : 'غلط'}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="quiz-choices">
                  {item.choices.map((choice, choiceIndex) => (
                    <button
                      key={choice}
                      type="button"
                      className={`quiz-choice${picked === choiceIndex ? ' selected' : ''}${
                        revealed && choiceIndex === item.answer ? ' is-answer' : ''
                      }`}
                      onClick={() => pick(item.id, choiceIndex)}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              )}

              {revealed ? <p className="quiz-explain">{item.explain}</p> : null}
            </div>
          )
        })}
      </div>

      <div className="lesson-cta">
        {!revealed ? (
          <button
            type="button"
            className="primary"
            disabled={Object.keys(answers).length === 0}
            onClick={() => setRevealed(true)}
          >
            صحّح الإجابات
          </button>
        ) : (
          <>
            <p className="quiz-score">
              نتيجتك: <b>{score}</b> من {items.length}
            </p>
            <button type="button" onClick={reset}>
              أعد المحاولة
            </button>
          </>
        )}
      </div>
    </section>
  )
}
