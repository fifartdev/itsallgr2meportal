import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import { format, addDays } from 'date-fns'
import { StatCard } from '@/components/ui/Card'
import { TourCard } from '@/components/tours/TourCard'
import type { Tour, User } from '@/payload-types'

export default async function DashboardPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/login')

  const role = (user as any).role as string
  const today = format(new Date(), 'yyyy-MM-dd')
  const in7Days = format(addDays(new Date(), 7), 'yyyy-MM-dd')

  const [todayTours, upcomingTours, partnerCount] = await Promise.all([
    payload.find({
      collection: 'tours',
      where: { date: { equals: today } },
      limit: 20,
      depth: 1,
      user,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'tours',
      where: {
        and: [
          { date: { greater_than: today } },
          { date: { less_than_equal: in7Days } },
        ],
      },
      limit: 10,
      depth: 1,
      user,
      overrideAccess: false,
    }),
    role === 'admin' || role === 'superadmin'
      ? payload.find({
          collection: 'users',
          where: { role: { equals: 'partner' } },
          limit: 0,
          user,
          overrideAccess: false,
        })
      : Promise.resolve({ totalDocs: 0 }),
  ])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Tours Today" value={todayTours.totalDocs} sub="scheduled for today" />
        <StatCard label="Next 7 Days" value={upcomingTours.totalDocs} sub="upcoming tours" />
        {(role === 'admin' || role === 'superadmin') && (
          <StatCard label="Active Partners" value={partnerCount.totalDocs} sub="registered guides" />
        )}
      </div>

      {/* Today's Tours */}
      {todayTours.docs.length > 0 && (
        <section>
          <h2 className="text-base font-semibold text-gray-800 mb-3">Today&apos;s Tours</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {todayTours.docs.map((tour) => {
              const t = tour as Tour
              const partner = t.assignedPartner as User | null
              const vehicle = t.assignedVehicle as any
              return (
                <TourCard
                  key={String(t.id)}
                  id={String(t.id)}
                  title={t.title}
                  date={t.date}
                  startTime={t.startTime}
                  status={t.status}
                  partnerName={partner?.name}
                  vehicleName={vehicle?.name}
                />
              )
            })}
          </div>
        </section>
      )}

      {/* Upcoming */}
      {upcomingTours.docs.length > 0 && (
        <section>
          <h2 className="text-base font-semibold text-gray-800 mb-3">Upcoming (next 7 days)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {upcomingTours.docs.map((tour) => {
              const t = tour as Tour
              const partner = t.assignedPartner as User | null
              return (
                <TourCard
                  key={String(t.id)}
                  id={String(t.id)}
                  title={t.title}
                  date={t.date}
                  startTime={t.startTime}
                  status={t.status}
                  partnerName={partner?.name}
                />
              )
            })}
          </div>
        </section>
      )}

      {todayTours.docs.length === 0 && upcomingTours.docs.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🗓</p>
          <p className="text-sm">No tours scheduled for today or the next 7 days.</p>
        </div>
      )}
    </div>
  )
}
