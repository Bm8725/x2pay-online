import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

const protectedPaths = ['/dashboard', '/panou', '/vezerlopult'];
const authPaths = [
  '/login',
  '/autentificare',
  '/bejelentkezes',
  '/register',
  '/inregistrare',
  '/regisztracio'
];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const localeMatch = pathname.match(/^\/(ro|en|hu)(\/.*)?$/);
  const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;
  const pathWithoutLocale = localeMatch?.[2] || '/';

  // verifica sesiunea NextAuth
  const token = await getToken({ req, secret: process.env.AUTH_SECRET });

  if (!token && protectedPaths.some((p) => pathWithoutLocale.startsWith(p))) {
    return NextResponse.redirect(new URL(`/${locale}/login`, req.url));
  }

  if (token && authPaths.some((p) => pathWithoutLocale.startsWith(p))) {
    return NextResponse.redirect(new URL(`/${locale}/dashboard`, req.url));
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};