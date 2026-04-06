import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import type { User } from '@/payload-types'

export default async function PartnersPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/')
  if ((user as any).role !== 'admin') redirect('/portal/dashboard')

  const partners = await payload.find({
    collection: 'users',
    where: { role: { equals: 'partner' } },
    sort: 'name',
    limit: 100,
    user,
    overrideAccess: false,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Partners / Guides</h1>
          <p className="text-sm text-gray-400 mt-0.5">{partners.totalDocs} registered</p>
        </div>
        <Link
          href="/portal/partners/new"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New partner
        </Link>
      </div>

      {partners.docs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">👥</p>
          <p className="text-sm">No partners yet.</p>
          <Link href="/portal/partners/new" className="mt-4 inline-block text-blue-600 text-sm hover:underline">
            Add your first partner
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(partners.docs as User[]).map((partner) => {
            const profile = (partner as any).partnerProfile
            return (
              <Card key={String(partner.id)} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold shrink-0">
                  {(partner.name ?? partner.email)
                    .split(' ')
                    .map((n: string) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{partner.name}</p>
                  <p className="text-xs text-gray-500 truncate">{partner.email}</p>
                  {profile?.phone && (
                    <p className="text-xs text-gray-500 mt-1">{profile.phone}</p>
                  )}
                  {profile?.languages && (
                    <p className="text-xs text-gray-400 mt-0.5">{profile.languages}</p>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
