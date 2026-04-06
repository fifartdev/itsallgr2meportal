'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  href: string
  icon: string
  adminOnly?: boolean
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/portal/dashboard', icon: '▤' },
  { label: 'Tours', href: '/portal/tours', icon: '🗺' },
  { label: 'Clients', href: '/portal/clients', icon: '👤' },
  { label: 'Calendar', href: '/portal/calendar', icon: '📅' },
  { label: 'Partners', href: '/portal/partners', icon: '👥', adminOnly: true },
  { label: 'Vehicles', href: '/portal/vehicles', icon: '🚐', adminOnly: true },
  { label: 'Settings', href: '/portal/settings', icon: '⚙', adminOnly: true },
]

interface PortalSidebarProps {
  role: string
  siteName?: string
}

export function PortalSidebar({ role, siteName }: PortalSidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const visibleItems = navItems.filter((item) => !item.adminOnly || role === 'admin')

  return (
    <aside
      className={cn(
        'flex flex-col bg-white border-r border-gray-200 transition-all duration-200',
        collapsed ? 'w-16' : 'w-56',
      )}
    >
      {/* Logo / Site name */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
        {!collapsed && (
          <span className="text-sm font-semibold text-gray-800 truncate">
            {siteName ?? 'Tour Portal'}
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {visibleItems.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
              )}
              title={collapsed ? item.label : undefined}
            >
              <span className="text-base leading-none">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Role badge */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-gray-200">
          <span className="text-xs text-gray-400 capitalize">{role}</span>
        </div>
      )}
    </aside>
  )
}
