export const LESSONS = [
  {
    id: 'numbering',
    title: 'أنظمة العد',
    short: 'Binary · Octal · Hex',
    blurb: 'ليه الكمبيوتر بيستخدم الثنائي، وإزاي نحوّل بين القواعد.',
  },
  {
    id: 'gates',
    title: 'البوابات المنطقية',
    short: 'NOT · AND · OR',
    blurb: 'أساس الدوائر الرقمية مع أمثلة تفاعلية على اللوحة.',
  },
]

export function lessonById(id) {
  return LESSONS.find((lesson) => lesson.id === id) ?? LESSONS[0]
}
