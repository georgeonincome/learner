import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that require an authenticated session. Route-group folder names never
// appear in the request pathname, so these are real URL prefixes.
const PROTECTED_PREFIXES = [
  '/user',
  '/dashboard',
  '/checkout',
  '/orders',
  '/library',
  // Community and appointment pages are public to read; write APIs enforce auth.
]

// Auth routes stay reachable even with a session cookie. Cookie presence is not
// proof of a valid session, and bouncing a signed-in visitor to "/" broke the
// navbar's auth links. Pages/APIs perform the real server-side verification.
const AUTH_PREFIXES: string[] = []

const PUBLIC_PREFIXES = [
  '/',
  '/blog',
  '/courses',
  '/course-detail',
  '/books',
  '/book',
  '/community',
  '/api',
  '/_next',
  '/static',
  '/favicon.ico',
  '/signin',
  '/login',
  '/signup',
  '/verify',
  '/reset-password',
  '/robots.txt',
  '/sitemap.xml',
]

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))
}

function isAuth(pathname: string) {
  return AUTH_PREFIXES.some((p) => pathname.startsWith(p))
}

function isPublic(pathname: string) {
  return PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessionCookie = request.cookies.get('lena_session')?.value

  // If accessing a protected route without a session cookie, redirect to signin
  if (isProtected(pathname) && !sessionCookie) {
    const signinUrl = new URL('/signin', request.url)
    signinUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(signinUrl)
  }

  // Public routes: allow
  if (isPublic(pathname) || !sessionCookie) {
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
