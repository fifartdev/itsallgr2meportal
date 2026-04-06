import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import { TourCalendar } from '@/components/calendar/TourCalendar'
import { getCurrentYearMonth, getMonthRange } from '@/lib/utils'
import type { Tour } from '@/payload-types'

interface CalendarPageProps {
  searchParams: Promise<{ month?: string }>
}

export default async function CalendarPage({ searchParams }: CalendarPageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/login')

  const params = await searchParams
  const yearMonth = params.month ?? getCurrentYearMonth()
  const { start, end } = getMonthRange(yearMonth)

  const tours = await payload.find({
    collection: 'tours',
    where: {
      and: [
        { date: { greater_than_equal: start } },
        { date: { less_than_equal: end } },
      ],
    },
    limit: 200,
    depth: 0,
    user,
    overrideAccess: false,
  })

  const calendarTours = (tours.docs as Tour[]).map((t) => ({
    id: String(t.id),
    title: t.title,
    date: t.date,
    startTime: t.startTime,
    status: t.status,
  }))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <TourCalendar yearMonth={yearMonth} tours={calendarTours} />
      </div>
    </div>
  )
}
