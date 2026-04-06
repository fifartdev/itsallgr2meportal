import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { Vehicle } from '@/payload-types'

const vehicleTypeLabel: Record<string, string> = {
  car: 'Car',
  van: 'Van',
  minibus: 'Minibus',
  bus: 'Bus',
}

const vehicleStatusVariant: Record<string, 'green' | 'yellow' | 'gray'> = {
  available: 'green',
  'in-use': 'yellow',
  maintenance: 'gray',
}

export default async function VehiclesPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/')
  if ((user as any).role !== 'admin') redirect('/portal/dashboard')

  const vehicles = await payload.find({
    collection: 'vehicles',
    sort: 'name',
    limit: 100,
    user,
    overrideAccess: false,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vehicles</h1>
          <p className="text-sm text-gray-400 mt-0.5">{vehicles.totalDocs} vehicles</p>
        </div>
        <Link
          href="/portal/vehicles/new"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New vehicle
        </Link>
      </div>

      {vehicles.docs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🚐</p>
          <p className="text-sm">No vehicles yet.</p>
          <Link href="/portal/vehicles/new" className="mt-4 inline-block text-blue-600 text-sm hover:underline">
            Add your first vehicle
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(vehicles.docs as Vehicle[]).map((v) => (
            <Card key={String(v.id)} className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-gray-900">{v.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {v.type ? vehicleTypeLabel[v.type] : ''}
                  {v.capacity ? ` · ${v.capacity} seats` : ''}
                  {v.licensePlate ? ` · ${v.licensePlate}` : ''}
                </p>
                {v.notes && <p className="text-xs text-gray-400 mt-1">{v.notes}</p>}
              </div>
              <Badge
                label={v.status ?? 'available'}
                variant={vehicleStatusVariant[v.status ?? 'available']}
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
