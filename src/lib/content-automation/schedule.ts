export type ContentSchedule = {
  frequency?: 'daily' | 'weekdays' | 'weekly' | 'monthly' | null
  runTime?: string | null
  timeZone?: string | null
  daysOfWeek?: string[] | null
  dayOfMonth?: number | null
}

type ZonedParts = {
  year: number
  month: number
  day: number
  weekday: number
  hour: number
  minute: number
}

const weekdayNumbers: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
}

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const value = (type: string) => parts.find((part) => part.type === type)?.value || '0'
  const weekdayText = value('weekday').toLowerCase()

  return {
    year: Number(value('year')),
    month: Number(value('month')),
    day: Number(value('day')),
    weekday: weekdayNumbers[weekdayText] ?? 0,
    hour: Number(value('hour')),
    minute: Number(value('minute')),
  }
}

function localDateToUTC(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date | null {
  const wanted = Date.UTC(year, month - 1, day, hour, minute)
  let guess = wanted

  // Iteratively correct the UTC guess against the selected IANA timezone.
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const actual = getZonedParts(new Date(guess), timeZone)
    const actualAsUTC = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
    )
    guess += wanted - actualAsUTC
  }

  const result = new Date(guess)
  const check = getZonedParts(result, timeZone)

  // Skip local clock times that do not exist during a daylight-saving transition.
  if (
    check.year !== year ||
    check.month !== month ||
    check.day !== day ||
    check.hour !== hour ||
    check.minute !== minute
  ) {
    return null
  }

  return result
}

function parseRunTime(value?: string | null): { hour: number; minute: number } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || '09:00')
  if (!match) return { hour: 9, minute: 0 }
  return { hour: Number(match[1]), minute: Number(match[2]) }
}

function selectedWeekdays(plan: ContentSchedule): number[] {
  const selected = (plan.daysOfWeek || [])
    .map((day) => {
      const normalized = String(day).toLowerCase()
      return weekdayNumbers[normalized] ?? Number(normalized)
    })
    .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6)

  if (selected.length > 0) return [...new Set(selected)]
  return [1]
}

/**
 * Returns the next local wall-clock execution time as a UTC Date.
 * Supports daily, Monday-Friday, selected weekdays, and monthly schedules.
 */
export function calculateNextContentRun(
  plan: ContentSchedule,
  after = new Date(),
): Date {
  const timeZone = plan.timeZone || 'Asia/Tehran'
  const { hour, minute } = parseRunTime(plan.runTime)
  const frequency = plan.frequency || 'daily'
  const start = getZonedParts(after, timeZone)
  const selectedDays = selectedWeekdays(plan)
  const targetDay = Math.max(1, Math.min(31, Number(plan.dayOfMonth) || 1))
  const startCalendar = new Date(Date.UTC(start.year, start.month - 1, start.day))

  // 370 days covers the next occurrence of even an unusual monthly schedule.
  for (let offset = 0; offset <= 370; offset += 1) {
    const calendarDate = new Date(startCalendar.getTime() + offset * 86_400_000)
    const year = calendarDate.getUTCFullYear()
    const month = calendarDate.getUTCMonth() + 1
    const day = calendarDate.getUTCDate()
    const weekday = calendarDate.getUTCDay()

    if (frequency === 'weekdays' && (weekday === 0 || weekday === 6)) continue
    if (frequency === 'weekly' && !selectedDays.includes(weekday)) continue
    const lastDayOfMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
    if (frequency === 'monthly' && day !== Math.min(targetDay, lastDayOfMonth)) continue

    const candidate = localDateToUTC(year, month, day, hour, minute, timeZone)
    if (!candidate) continue

    // Compare at minute precision so a scheduler polling at 09:00:20
    // still catches the 09:00 run rather than postponing it to tomorrow.
    if (candidate.getTime() > after.getTime()) return candidate
  }

  throw new Error('Could not calculate the next content automation run.')
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date())
    return true
  } catch {
    return false
  }
}

export function isValidRunTime(value: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value)
}
