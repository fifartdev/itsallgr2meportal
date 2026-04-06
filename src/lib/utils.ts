import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns'

export function formatTourDate(dateString: string): string {
  try {
    return format(parseISO(dateString), 'EEEE, MMMM d, yyyy')
  } catch {
    return dateString
  }
}

export function formatTourDateShort(dateString: string): string {
  try {
    return format(parseISO(dateString), 'MMM d, yyyy')
  } catch {
    return dateString
  }
}

export function getMonthRange(yearMonth: string): { start: string; end: string } {
  const date = parseISO(`${yearMonth}-01`)
  return {
    start: format(startOfMonth(date), 'yyyy-MM-dd'),
    end: format(endOfMonth(date), 'yyyy-MM-dd'),
  }
}

export function getCurrentYearMonth(): string {
  return format(new Date(), 'yyyy-MM')
}

export function formatTime(time: string | null | undefined): string {
  if (!time) return '—'
  return time
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}
