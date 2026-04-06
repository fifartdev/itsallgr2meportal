import type { CollectionConfig, Access, FieldAccess } from 'payload'

const roleFieldAccess: FieldAccess = ({ req: { user } }) =>
  (user as any)?.role === 'superadmin'

const usersReadAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  const role = (user as any).role
  if (role === 'superadmin' || role === 'admin') return true
  return { id: { equals: user.id } }
}

const usersUpdateAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  const role = (user as any).role
  if (role === 'superadmin' || role === 'admin') return true
  return { id: { equals: user.id } }
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'createdAt'],
  },
  access: {
    read: usersReadAccess,
    create: ({ req: { user } }) => {
      const role = (user as any)?.role
      return role === 'superadmin' || role === 'admin'
    },
    update: usersUpdateAccess,
    delete: ({ req: { user } }) => (user as any)?.role === 'superadmin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'partner',
      saveToJWT: true,
      options: [
        { label: 'Super Admin', value: 'superadmin' },
        { label: 'Admin', value: 'admin' },
        { label: 'Partner / Guide', value: 'partner' },
      ],
      access: {
        update: roleFieldAccess,
      },
    },
    {
      name: 'partnerProfile',
      type: 'group',
      admin: {
        condition: (data) => data?.role === 'partner',
      },
      fields: [
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'phone',
          type: 'text',
        },
        {
          name: 'bio',
          type: 'textarea',
        },
        {
          name: 'languages',
          type: 'text',
          admin: { description: 'Comma-separated, e.g. English, Greek, French' },
        },
      ],
    },
  ],
}
