import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: {
    group: 'Settings',
  },
  access: {
    read: () => true,
    update: ({ req: { user } }) => {
      const role = (user as any)?.role
      return role === 'superadmin' || role === 'admin'
    },
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      defaultValue: "It's all Greek to Me — Operations Portal",
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'contactEmail',
      type: 'email',
    },
    {
      name: 'contactPhone',
      type: 'text',
    },
  ],
}
