import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { redirect } from 'next/navigation'
import { PortalSidebar } from '@/components/layout/PortalSidebar'
import { PortalHeader } from '@/components/layout/PortalHeader'
import './portal.css'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) redirect('/login')

  const role = (user as any).role as string
  if (role === 'superadmin') redirect('/admin')

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <PortalSidebar role={role} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <PortalHeader userName={(user as any).name ?? user.email} userEmail={user.email} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}
