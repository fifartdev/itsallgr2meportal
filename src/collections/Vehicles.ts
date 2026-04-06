import type { CollectionConfig, Access } from 'payload'

const adminOrSuperAdmin: Access = ({ req: { user } }) => {
  const role = (user as any)?.role
  return role === 'superadmin' || role === 'admin'
}

export const Vehicles: CollectionConfig = {
  slug: 'vehicles',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'licensePlate', 'type', 'capacity', 'status'],
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: adminOrSuperAdmin,
    update: adminOrSuperAdmin,
    delete: adminOrSuperAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { description: 'e.g. "White Mercedes Sprinter"' },
    },
    {
      name: 'licensePlate',
      type: 'text',
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Car', value: 'car' },
        { label: 'Van', value: 'van' },
        { label: 'Minibus', value: 'minibus' },
        { label: 'Bus', value: 'bus' },
      ],
    },
    {
      name: 'capacity',
      type: 'number',
      admin: { description: 'Maximum passenger capacity' },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'available',
      options: [
        { label: 'Available', value: 'available' },
        { label: 'In Use', value: 'in-use' },
        { label: 'Maintenance', value: 'maintenance' },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
    },
  ],
}
