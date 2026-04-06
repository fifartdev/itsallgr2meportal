import { Badge } from '@/components/ui/Badge'
import { formatTime } from '@/lib/utils'

interface Client {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  pickupLocation?: string | null
  pickupTime?: string | null
  participantCount?: number | null
  specialRequirements?: string | null
  bookingSource?: string | null
  status: string
}

interface ClientTableProps {
  clients: Client[]
}

export function ClientTable({ clients }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">
        No clients for this tour yet.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            {['Name', 'Contact', 'Pickup Location', 'Pickup Time', 'Pax', 'Source', 'Status', 'Notes'].map(
              (h) => (
                <th
                  key={h}
                  className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider py-3 px-4"
                >
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {clients.map((client) => (
            <tr key={client.id} className="hover:bg-gray-50">
              <td className="py-3 px-4 font-medium text-gray-900 whitespace-nowrap">
                {client.firstName} {client.lastName}
              </td>
              <td className="py-3 px-4 text-gray-600">
                {client.email && <p>{client.email}</p>}
                {client.phone && <p>{client.phone}</p>}
              </td>
              <td className="py-3 px-4 text-gray-600 max-w-xs">
                {client.pickupLocation ?? <span className="text-gray-300">—</span>}
              </td>
              <td className="py-3 px-4 whitespace-nowrap text-gray-700 font-medium">
                {formatTime(client.pickupTime)}
              </td>
              <td className="py-3 px-4 text-center text-gray-700">
                {client.participantCount ?? 1}
              </td>
              <td className="py-3 px-4 text-gray-500 capitalize">
                {client.bookingSource ?? '—'}
              </td>
              <td className="py-3 px-4">
                <Badge label={client.status} clientStatus={client.status} />
              </td>
              <td className="py-3 px-4 text-gray-500 text-xs max-w-xs">
                {client.specialRequirements ?? <span className="text-gray-300">—</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
