export const localDateKey = (date = new Date()) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-')

export const calculateAge = (value: string, today = new Date()): number => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return Number.NaN
  const birth = new Date(`${value}T00:00:00`)
  if (!Number.isFinite(birth.getTime()) || localDateKey(birth) !== value || value > localDateKey(today)) return Number.NaN
  const beforeBirthday = today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  return today.getFullYear() - birth.getFullYear() - Number(beforeBirthday)
}

export const isAtLeastEighteen = (value: string, today = new Date()) =>
  calculateAge(value, today) >= 18
