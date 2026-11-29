import { NextResponse, type NextRequest } from 'next/server';
import { BETA_COOKIE, betaPassword, betaToken } from '@/lib/betaGate';

export async function middleware(request: NextRequest) {
  const password = betaPassword();
  if (!password) return NextResponse.next();

  const cookie = request.cookies.get(BETA_COOKIE)?.value;
  if (cookie && cookie === (await betaToken(password))) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  }

  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Beta access required' }, { status: 401 });
  }

  const login = request.nextUrl.clone();
  login.pathname = '/beta-login';
  login.search = '';
  login.searchParams.set(
    'next',
    request.nextUrl.pathname + request.nextUrl.search,
  );
  return NextResponse.redirect(login);
}

export const config = {
  // Everything except the login itself, Next.js internals and static files.
  matcher: [
    '/((?!beta-login|api/beta-login|_next/static|_next/image|assets/|fonts/|favicon.ico|icon|apple-icon|manifest|opengraph-image).*)',
  ],
};
