'use client'

import { useRouter } from 'next/navigation'
import { format, parseISO, getDaysInMonth, startOfMonth, getDay } from 'date-fns'
import { TourCard } from '@/components/tours/TourCard'

interface CalendarTour {
  id: string
  title: string
  date: string
  startTime?: string | null
  status: string
}

interface TourCalendarProps {
  yearMonth: string // "YYYY-MM"
  tours: CalendarTour[]
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function TourCalendar({ yearMonth, tours }: TourCalendarProps) {
  const router = useRouter()
  const monthDate = parseISO(`${yearMonth}-01`)
  const daysInMonth = getDaysInMonth(monthDate)

  // 0=Sun..6=Sat → convert to Mon-first (0=Mon..6=Sun)
  const rawFirstDay = getDay(startOfMonth(monthDate))
  const firstDayOffset = (rawFirstDay + 6) % 7

  // Group tours by date string "YYYY-MM-DD"
  const toursByDate: Record<string, CalendarTour[]> = {}
  for (const tour of tours) {
    const key = tour.date.slice(0, 10)
    if (!toursByDate[key]) toursByDate[key] = []
    toursByDate[key].push(tour)
  }

  function navigate(direction: -1 | 1) {
    const [year, month] = yearMonth.split('-').map(Number)
    const d = new Date(year, month - 1 + direction, 1)
    router.push(`/portal/calendar?month=${format(d, 'yyyy-MM')}`)
  }

  const totalCells = firstDayOffset + daysInMonth
  const rows = Math.ceil(totalCells / 7)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
        >
          ← Prev
        </button>
        <h2 className="text-lg font-semibold text-gray-900">
          {format(monthDate, 'MMMM yyyy')}
        </h2>
        <button
          onClick={() => navigate(1)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
        >
          Next →
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-gray-400 py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 border-l border-t border-gray-200">
        {Array.from({ length: rows * 7 }).map((_, idx) => {
          const dayNumber = idx - firstDayOffset + 1
          const isCurrentMonth = dayNumber >= 1 && dayNumber <= daysInMonth
          const dateKey = isCurrentMonth
            ? `${yearMonth}-${String(dayNumber).padStart(2, '0')}`
            : null
          const dayTours = dateKey ? (toursByDate[dateKey] ?? []) : []
          const today = format(new Date(), 'yyyy-MM-dd')
          const isToday = dateKey === today

          return (
            <div
              key={idx}
              className="border-r border-b border-gray-200 min-h-[100px] p-1.5"
            >
              {isCurrentMonth && (
                <>
                  <p
                    className={`text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full ${
                      isToday
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-500'
                    }`}
                  >
                    {dayNumber}
                  </p>
                  <div className="space-y-1">
                    {dayTours.map((tour) => (
                      <TourCard
                        key={tour.id}
                        id={tour.id}
                        title={tour.title}
                        date={tour.date}
                        startTime={tour.startTime}
                        status={tour.status}
                        compact
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
