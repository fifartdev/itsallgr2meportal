import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { TourCard } from '@/components/tours/TourCard'
import type { Tour, User } from '@/payload-types'
import type { Where } from 'payload'

interface ToursPageProps {
  searchParams: Promise<{ date?: string; status?: string; partner?: string }>
}

export default async function ToursPage({ searchParams }: ToursPageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/')

  const role = (user as any).role
  const params = await searchParams
  const where: Where = {}
  const conditions: Where[] = []

  if (params.date) conditions.push({ date: { equals: params.date } })
  if (params.status) conditions.push({ status: { equals: params.status } })
  if (params.partner) conditions.push({ assignedPartner: { equals: params.partner } })

  if (conditions.length > 0) where.and = conditions

  const tours = await payload.find({
    collection: 'tours',
    where: Object.keys(where).length ? where : undefined,
    sort: '-date',
    limit: 50,
    depth: 1,
    user,
    overrideAccess: false,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tours</h1>
          <p className="text-sm text-gray-400 mt-0.5">{tours.totalDocs} total</p>
        </div>
        {(role === 'admin' || role === 'superadmin') && (
          <Link
            href="/portal/tours/new"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            + New tour
          </Link>
        )}
      </div>

      {tours.docs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🗺</p>
          <p className="text-sm">No tours found.</p>
          {(role === 'admin' || role === 'superadmin') && (
            <Link href="/portal/tours/new" className="mt-4 inline-block text-blue-600 text-sm hover:underline">
              Create your first tour
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tours.docs.map((tour) => {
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
      )}
    </div>
  )
}
