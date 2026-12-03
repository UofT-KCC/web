import { NextResponse } from 'next/server';
import { BETA_COOKIE, betaPassword, betaToken, safeNext } from '@/lib/betaGate';

export async function POST(request: Request) {
  const form = await request.formData();
  const next = safeNext(form.get('next')?.toString());
  const password = betaPassword();
  const url = new URL(request.url);

  if (!password) return NextResponse.redirect(new URL(next, url), 303);

  if (form.get('password')?.toString() !== password) {
    const retry = new URL('/beta-login', url);
    retry.searchParams.set('next', next);
    retry.searchParams.set('error', '1');
    return NextResponse.redirect(retry, 303);
  }

  const response = NextResponse.redirect(new URL(next, url), 303);
  response.cookies.set(BETA_COOKIE, await betaToken(password), {
    httpOnly: true,
    secure: url.protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
