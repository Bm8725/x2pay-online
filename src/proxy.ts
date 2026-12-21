import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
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

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const localeMatch = pathname.match(/^\/(ro|en|hu)(\/.*)?$/);
  const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;
  const pathWithoutLocale = localeMatch?.[2] || '/';

  const token =
    req.cookies.get('authjs.session-token')?.value ||
    req.cookies.get('__Secure-authjs.session-token')?.value;
  const isAuthenticated = Boolean(token);

  const isProtectedRoute = protectedPaths.some((path) =>
    pathWithoutLocale.startsWith(path)
  );
  const isAuthRoute = authPaths.some((path) =>
    pathWithoutLocale.startsWith(path)
  );

  if (isProtectedRoute && !isAuthenticated) {
    const loginUrls: Record<string, string> = {
      ro: '/ro/autentificare',
      en: '/en/login',
      hu: '/hu/bejelentkezes'
    };
    return NextResponse.redirect(new URL(loginUrls[locale], req.url));
  }

  if (isAuthRoute && isAuthenticated) {
    const dashboardUrls: Record<string, string> = {
      ro: '/ro/panou',
      en: '/en/dashboard',
      hu: '/hu/vezerlopult'
    };
    return NextResponse.redirect(new URL(dashboardUrls[locale], req.url));
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
