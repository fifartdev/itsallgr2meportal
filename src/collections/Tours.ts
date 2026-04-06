import type { CollectionConfig, Access } from 'payload'

const toursReadAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  const role = (user as any).role
  if (role === 'superadmin' || role === 'admin') return true
  return { assignedPartner: { equals: user.id } }
}

const adminOrSuperAdmin: Access = ({ req: { user } }) => {
  const role = (user as any)?.role
  return role === 'superadmin' || role === 'admin'
}

export const Tours: CollectionConfig = {
  slug: 'tours',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'date', 'status', 'assignedPartner'],
  },
  access: {
    read: toursReadAccess,
    create: adminOrSuperAdmin,
    update: adminOrSuperAdmin,
    delete: adminOrSuperAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
          displayFormat: 'MMM d, yyyy',
        },
      },
    },
    {
      name: 'startTime',
      type: 'text',
      admin: { description: 'Start time in HH:MM format (e.g. 09:00)' },
    },
    {
      name: 'meetingPoint',
      type: 'text',
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'scheduled',
      options: [
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'Active', value: 'active' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
    {
      name: 'assignedPartner',
      type: 'relationship',
      relationTo: 'users',
      filterOptions: {
        role: { equals: 'partner' },
      },
      admin: { description: 'Guide assigned to this tour' },
    },
    {
      name: 'assignedVehicle',
      type: 'relationship',
      relationTo: 'vehicles',
      admin: { description: 'Vehicle assigned (optional)' },
    },
    {
      name: 'notes',
      type: 'textarea',
    },
  ],
}
