import { cn } from '@/lib/utils'

type BadgeVariant = 'blue' | 'green' | 'gray' | 'red' | 'yellow'

const variantClasses: Record<BadgeVariant, string> = {
  blue: 'bg-blue-100 text-blue-700',
  green: 'bg-green-100 text-green-700',
  gray: 'bg-gray-100 text-gray-600',
  red: 'bg-red-100 text-red-700',
  yellow: 'bg-yellow-100 text-yellow-700',
}

const tourStatusVariant: Record<string, BadgeVariant> = {
  scheduled: 'blue',
  active: 'green',
  completed: 'gray',
  cancelled: 'red',
}

const clientStatusVariant: Record<string, BadgeVariant> = {
  confirmed: 'green',
  cancelled: 'red',
  'no-show': 'yellow',
}

interface BadgeProps {
  label: string
  variant?: BadgeVariant
  tourStatus?: string
  clientStatus?: string
  className?: string
}

export function Badge({ label, variant, tourStatus, clientStatus, className }: BadgeProps) {
  const resolvedVariant =
    variant ??
    (tourStatus ? tourStatusVariant[tourStatus] : undefined) ??
    (clientStatus ? clientStatusVariant[clientStatus] : undefined) ??
    'gray'

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantClasses[resolvedVariant],
        className,
      )}
    >
      {label}
    </span>
  )
}
