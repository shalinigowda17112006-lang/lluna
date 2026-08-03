import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decryptSession } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('evaltrack_session')?.value;
  const session = token ? await decryptSession(token) : null;

  // Protect Admin routes
  if (pathname.startsWith('/admin')) {
    if (!session || session.role !== 'admin') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect Evaluator routes
  if (pathname.startsWith('/evaluator')) {
    if (!session || session.role !== 'evaluator') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect root path
  if (pathname === '/') {
    if (session?.role === 'admin') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    if (session?.role === 'evaluator') {
      return NextResponse.redirect(new URL('/evaluator/dashboard', request.url));
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If visiting login page while already authenticated
  if (pathname === '/login' && session) {
    if (session.role === 'admin') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    if (session.role === 'evaluator') {
      return NextResponse.redirect(new URL('/evaluator/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/public).*)'],
};
