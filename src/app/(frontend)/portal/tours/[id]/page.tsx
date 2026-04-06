import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ClientTable } from '@/components/tours/ClientTable'
import { formatTourDate, formatTime } from '@/lib/utils'
import type { Tour, User, Vehicle, Client } from '@/payload-types'

interface TourDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/')

  const { id } = await params
  const role = (user as any).role

  let tour: Tour
  try {
    tour = (await payload.findByID({
      collection: 'tours',
      id,
      depth: 2,
      user,
      overrideAccess: false,
    })) as Tour
  } catch {
    notFound()
  }

  const clientsResult = await payload.find({
    collection: 'clients',
    where: { tour: { equals: id } },
    sort: 'pickupTime',
    limit: 200,
    user,
    overrideAccess: false,
  })

  const partner = tour.assignedPartner as User | null
  const vehicle = tour.assignedVehicle as Vehicle | null
  const clients = clientsResult.docs as Client[]

  const totalPax = clients.reduce((sum, c) => sum + (c.participantCount ?? 1), 0)

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/portal/tours" className="text-sm text-gray-400 hover:text-gray-600 mb-1 inline-block">
            ← Tours
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{tour.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{formatTourDate(tour.date)}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge label={tour.status} tourStatus={tour.status} />
          {(role === 'admin' || role === 'superadmin') && (
            <Link
              href={`/portal/tours/${id}/edit`}
              className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Edit tour
            </Link>
          )}
        </div>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Start Time</p>
          <p className="text-lg font-semibold text-gray-900">{formatTime(tour.startTime)}</p>
        </Card>
        <Card>
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Meeting Point</p>
          <p className="text-sm text-gray-700">{tour.meetingPoint ?? '—'}</p>
        </Card>
        <Card>
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Guide</p>
          <p className="text-sm font-semibold text-gray-900">{partner?.name ?? 'Unassigned'}</p>
          {partner?.email && <p className="text-xs text-gray-400 mt-0.5">{partner.email}</p>}
        </Card>
        <Card>
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Vehicle</p>
          <p className="text-sm text-gray-700">{vehicle?.name ?? '—'}</p>
          {vehicle?.licensePlate && (
            <p className="text-xs text-gray-400 mt-0.5">{vehicle.licensePlate}</p>
          )}
        </Card>
      </div>

      {/* Client list */}
      <Card padding={false}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Clients</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{clients.length} bookings · {totalPax} pax</span>
            {(role === 'admin' || role === 'superadmin') && (
              <Link
                href={`/portal/tours/${id}/clients/new`}
                className="text-sm px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                + Add guest
              </Link>
            )}
          </div>
        </div>
        <ClientTable clients={clients.map((c) => ({
          id: String(c.id),
          firstName: c.firstName,
          lastName: c.lastName,
          email: c.email,
          phone: c.phone,
          pickupLocation: c.pickupLocation,
          pickupTime: c.pickupTime,
          participantCount: c.participantCount,
          specialRequirements: c.specialRequirements,
          bookingSource: c.bookingSource,
          status: c.status ?? 'confirmed',
        }))} />
      </Card>

      {tour.notes && (
        <Card>
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-2">Notes</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{tour.notes}</p>
        </Card>
      )}
    </div>
  )
}
