import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { formatTourDateShort, formatTime } from '@/lib/utils'

interface TourCardProps {
  id: string
  title: string
  date: string
  startTime?: string | null
  status: string
  partnerName?: string
  vehicleName?: string
  clientCount?: number
  compact?: boolean
}

export function TourCard({
  id,
  title,
  date,
  startTime,
  status,
  partnerName,
  vehicleName,
  clientCount,
  compact = false,
}: TourCardProps) {
  if (compact) {
    return (
      <Link
        href={`/portal/tours/${id}`}
        className="block bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md px-2 py-1 text-xs transition-colors"
      >
        <p className="font-medium text-blue-800 truncate">{title}</p>
        {startTime && <p className="text-blue-600">{formatTime(startTime)}</p>}
      </Link>
    )
  }

  return (
    <Link
      href={`/portal/tours/${id}`}
      className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 truncate">{title}</p>
          <p className="text-sm text-gray-500 mt-0.5">
            {formatTourDateShort(date)}
            {startTime && <> · {formatTime(startTime)}</>}
          </p>
        </div>
        <Badge label={status} tourStatus={status} />
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
        {partnerName && (
          <span>
            <span className="font-medium text-gray-700">Guide:</span> {partnerName}
          </span>
        )}
        {vehicleName && (
          <span>
            <span className="font-medium text-gray-700">Vehicle:</span> {vehicleName}
          </span>
        )}
        {clientCount !== undefined && (
          <span>
            <span className="font-medium text-gray-700">Clients:</span> {clientCount}
          </span>
        )}
      </div>
    </Link>
  )
}
