import type { CollectionConfig, Access } from 'payload'

const clientsReadAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  const role = (user as any).role
  if (role === 'superadmin' || role === 'admin') return true
  return { 'tour.assignedPartner': { equals: user.id } }
}

const adminOrSuperAdmin: Access = ({ req: { user } }) => {
  const role = (user as any)?.role
  return role === 'superadmin' || role === 'admin'
}

export const Clients: CollectionConfig = {
  slug: 'clients',
  admin: {
    useAsTitle: 'lastName',
    defaultColumns: ['firstName', 'lastName', 'tour', 'pickupTime', 'status'],
  },
  access: {
    read: clientsReadAccess,
    create: adminOrSuperAdmin,
    update: adminOrSuperAdmin,
    delete: adminOrSuperAdmin,
  },
  fields: [
    {
      name: 'tour',
      type: 'relationship',
      relationTo: 'tours',
      required: true,
    },
    {
      name: 'firstName',
      type: 'text',
      required: true,
    },
    {
      name: 'lastName',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'pickupLocation',
      type: 'text',
      admin: { description: 'Full pickup address' },
    },
    {
      name: 'pickupTime',
      type: 'text',
      admin: { description: 'Pickup time in HH:MM format' },
    },
    {
      name: 'participantCount',
      type: 'number',
      defaultValue: 1,
      admin: { description: 'Total number of participants in this booking' },
    },
    {
      name: 'bookingSource',
      type: 'select',
      defaultValue: 'direct',
      options: [
        { label: 'Direct', value: 'direct' },
        { label: 'Viator', value: 'viator' },
        { label: 'GetYourGuide', value: 'gyg' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'specialRequirements',
      type: 'textarea',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'confirmed',
      options: [
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'No Show', value: 'no-show' },
      ],
    },
  ],
}
