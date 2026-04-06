import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'

export default async function SettingsPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/')
  if ((user as any).role !== 'admin') redirect('/portal/dashboard')

  const settings = await payload.findGlobal({
    slug: 'site-settings',
    user,
    overrideAccess: false,
  })

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <Card>
        <h2 className="text-base font-semibold text-gray-900 mb-4">Site Information</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex gap-4">
            <dt className="w-36 text-gray-500 shrink-0">Site Name</dt>
            <dd className="text-gray-900 font-medium">{settings.siteName ?? '—'}</dd>
          </div>
          <div className="flex gap-4">
            <dt className="w-36 text-gray-500 shrink-0">Contact Email</dt>
            <dd className="text-gray-900">{settings.contactEmail ?? '—'}</dd>
          </div>
          <div className="flex gap-4">
            <dt className="w-36 text-gray-500 shrink-0">Contact Phone</dt>
            <dd className="text-gray-900">{settings.contactPhone ?? '—'}</dd>
          </div>
        </dl>
        <p className="text-xs text-gray-400 mt-6">
          To edit site settings, contact the SuperAdmin.
        </p>
      </Card>
    </div>
  )
}
