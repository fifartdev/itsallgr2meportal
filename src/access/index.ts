import type { Access } from 'payload'

export const anyone: Access = () => true

export const authenticated: Access = ({ req: { user } }) => Boolean(user)

export const adminOrSuperAdmin: Access = ({ req: { user } }) => {
  const role = (user as any)?.role
  return role === 'superadmin' || role === 'admin'
}

export const superAdminOnly: Access = ({ req: { user } }) =>
  (user as any)?.role === 'superadmin'
