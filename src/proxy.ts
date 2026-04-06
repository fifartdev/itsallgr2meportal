import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PAYLOAD_TOKEN_COOKIE = 'payload-token'

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = Buffer.from(base64, 'base64').toString('utf-8')
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl

  const isPortal = pathname.startsWith('/portal')
  const isAdmin = pathname.startsWith('/admin')

  if (!isPortal && !isAdmin) {
    return NextResponse.next()
  }

  const token = request.cookies.get(PAYLOAD_TOKEN_COOKIE)?.value

  // Unauthenticated
  if (!token) {
    if (isAdmin) return NextResponse.next() // Let Payload handle its own auth
    const loginUrl = new URL('/', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  const decoded = decodeJwtPayload(token)
  if (!decoded || !decoded.role) {
    if (isAdmin) return NextResponse.next()
    return NextResponse.redirect(new URL('/', request.url))
  }

  const role = decoded.role as string

  // Protect /admin from non-superadmins
  if (isAdmin && role !== 'superadmin') {
    return NextResponse.redirect(new URL('/portal/dashboard', request.url))
  }

  if (isPortal) {
    // Superadmins should use /admin
    if (role === 'superadmin') {
      return NextResponse.redirect(new URL('/admin', request.url))
    }

    // Admin-only portal sections
    const adminOnlyPaths = ['/portal/partners', '/portal/vehicles', '/portal/settings']
    const isAdminOnly = adminOnlyPaths.some((p) => pathname.startsWith(p))
    if (isAdminOnly && role !== 'admin') {
      return NextResponse.redirect(new URL('/portal/dashboard', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/portal/:path*', '/admin/:path*'],
}
