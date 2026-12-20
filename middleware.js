import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

// First line of defence for admin pages. The admin API routes check the
// role again on the server (lib/auth.js), so they do not rely on this.
export async function middleware(req) {
  const token = await getToken({ req });
  if (!token) {
    const signIn = new URL('/login', req.url);
    signIn.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }
  if (token.role !== 'admin') {
    return NextResponse.redirect(new URL('/catalogo', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*']
};
