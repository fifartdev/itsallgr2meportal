import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { formatTime } from '@/lib/utils'
import type { Where } from 'payload'
import type { Client, Tour } from '@/payload-types'

interface ClientsPageProps {
  searchParams: Promise<{ search?: string; status?: string; source?: string }>
}

export default async function ClientsPage({ searchParams }: ClientsPageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/')

  const role = (user as any).role as string
  const params = await searchParams

  const conditions: Where[] = []
  if (params.status) conditions.push({ status: { equals: params.status } })
  if (params.source) conditions.push({ bookingSource: { equals: params.source } })

  const clients = await payload.find({
    collection: 'clients',
    where: conditions.length ? { and: conditions } : undefined,
    sort: '-createdAt',
    limit: 100,
    depth: 1,
    user,
    overrideAccess: false,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
          <p className="text-sm text-gray-400 mt-0.5">{clients.totalDocs} total</p>
        </div>
        {(role === 'admin' || role === 'superadmin') && (
          <Link
            href="/portal/clients/new"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            + New client
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <FilterLink href="/portal/clients" label="All" active={!params.status && !params.source} />
        <FilterLink href="/portal/clients?status=confirmed" label="Confirmed" active={params.status === 'confirmed'} />
        <FilterLink href="/portal/clients?status=cancelled" label="Cancelled" active={params.status === 'cancelled'} />
        <FilterLink href="/portal/clients?status=no-show" label="No Show" active={params.status === 'no-show'} />
        <span className="w-px bg-gray-200 self-stretch" />
        <FilterLink href="/portal/clients?source=direct" label="Direct" active={params.source === 'direct'} />
        <FilterLink href="/portal/clients?source=viator" label="Viator" active={params.source === 'viator'} />
        <FilterLink href="/portal/clients?source=gyg" label="GYG" active={params.source === 'gyg'} />
      </div>

      {clients.docs.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm">
          No clients found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Name', 'Contact', 'Tour', 'Pickup', 'Pax', 'Source', 'Status'].map((h) => (
                    <th
                      key={h}
                      className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {clients.docs.map((c) => {
                  const client = c as Client
                  const tour = client.tour as Tour | null
                  return (
                    <tr key={client.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900 whitespace-nowrap">
                        {client.firstName} {client.lastName}
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {client.email && <p>{client.email}</p>}
                        {client.phone && <p>{client.phone}</p>}
                        {!client.email && !client.phone && <span className="text-gray-300">—</span>}
                      </td>
                      <td className="py-3 px-4">
                        {tour ? (
                          <Link
                            href={`/portal/tours/${tour.id}`}
                            className="text-blue-600 hover:underline"
                          >
                            {tour.title}
                          </Link>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                        <p className="text-xs text-gray-400 truncate max-w-35">{client.pickupLocation ?? '—'}</p>
                        {client.pickupTime && (
                          <p className="font-medium text-gray-800">{formatTime(client.pickupTime)}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center text-gray-700">
                        {client.participantCount ?? 1}
                      </td>
                      <td className="py-3 px-4 text-gray-500 capitalize text-xs">
                        {client.bookingSource ?? '—'}
                      </td>
                      <td className="py-3 px-4">
                        <Badge label={client.status ?? 'confirmed'} clientStatus={client.status ?? 'confirmed'} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function FilterLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-blue-600 text-white'
          : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
      }`}
    >
      {label}
    </Link>
  )
}
