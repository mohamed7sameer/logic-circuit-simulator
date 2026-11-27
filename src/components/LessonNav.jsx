import { LESSONS } from '../lessons'

export default function LessonNav({ activeId, onSelect, boardOpen }) {
  return (
    <aside className="card lesson-nav">
      <h3>الدروس</h3>
      <p className="muted small">منهج الأسبوع: أنظمة العد + البوابات المنطقية.</p>
      <div className="lesson-nav-list">
        {LESSONS.map((lesson) => (
          <button
            key={lesson.id}
            type="button"
            className={`lesson-nav-item${activeId === lesson.id ? ' active' : ''}`}
            onClick={() => onSelect(lesson.id)}
          >
            <b>{lesson.title}</b>
            <small>{lesson.short}</small>
          </button>
        ))}
      </div>
      {boardOpen ? (
        <p className="hint small">أنت على لوحة مثال. ارجع للشرح من الزرار في الأعلى لو حابب تغيّر الدرس.</p>
      ) : null}
    </aside>
  )
}
