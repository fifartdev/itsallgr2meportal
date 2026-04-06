'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'

interface Tour {
  id: number
  title: string
  date: string
}

function NewClientForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedTour = searchParams.get('tour') ?? ''

  const [tours, setTours] = useState<Tour[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    tour: preselectedTour,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    pickupLocation: '',
    pickupTime: '',
    participantCount: '1',
    bookingSource: 'direct',
    specialRequirements: '',
    status: 'confirmed',
  })

  useEffect(() => {
    fetch('/api/tours?limit=200&sort=-date')
      .then((r) => r.json())
      .then((d) => setTours(d.docs ?? []))
      .catch(() => {})
  }, [])

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.tour) {
      setError('Please select a tour')
      return
    }
    setError('')
    setLoading(true)

    try {
      const body: Record<string, unknown> = {
        tour: Number(form.tour),
        firstName: form.firstName,
        lastName: form.lastName,
        participantCount: Number(form.participantCount) || 1,
        bookingSource: form.bookingSource,
        status: form.status,
      }
      if (form.email) body.email = form.email
      if (form.phone) body.phone = form.phone
      if (form.pickupLocation) body.pickupLocation = form.pickupLocation
      if (form.pickupTime) body.pickupTime = form.pickupTime
      if (form.specialRequirements) body.specialRequirements = form.specialRequirements

      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data?.errors?.[0]?.message ?? 'Failed to add client')
        return
      }

      router.push('/portal/clients')
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/portal/clients" className="text-sm text-gray-400 hover:text-gray-600 mb-1 inline-block">
          ← Clients
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">New Client</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tour *</label>
          <select
            required
            value={form.tour}
            onChange={(e) => set('tour', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">— Select a tour —</option>
            {tours.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}{t.date ? ` · ${new Date(t.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">First name *</label>
            <input
              type="text"
              required
              value={form.firstName}
              onChange={(e) => set('firstName', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Last name *</label>
            <input
              type="text"
              required
              value={form.lastName}
              onChange={(e) => set('lastName', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pickup location</label>
          <input
            type="text"
            value={form.pickupLocation}
            onChange={(e) => set('pickupLocation', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Hotel name or full address"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pickup time</label>
            <input
              type="time"
              value={form.pickupTime}
              onChange={(e) => set('pickupTime', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Participants</label>
            <input
              type="number"
              min="1"
              value={form.participantCount}
              onChange={(e) => set('participantCount', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Booking source</label>
            <select
              value={form.bookingSource}
              onChange={(e) => set('bookingSource', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="direct">Direct</option>
              <option value="viator">Viator</option>
              <option value="gyg">GetYourGuide</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Special requirements</label>
          <textarea
            value={form.specialRequirements}
            onChange={(e) => set('specialRequirements', e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Allergies, accessibility needs, etc."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={form.status}
            onChange={(e) => set('status', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no-show">No Show</option>
          </select>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Adding…' : 'Add client'}
          </button>
          <Link
            href="/portal/clients"
            className="px-5 py-2 text-sm text-gray-600 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}

export default function NewClientPage() {
  return (
    <Suspense>
      <NewClientForm />
    </Suspense>
  )
}
