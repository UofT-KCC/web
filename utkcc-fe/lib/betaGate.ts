// Password gate for the beta site (kcc-beta-dev.vercel.app). It only switches
// on when BETA_PASSWORD is set, so the live site, which doesn't have that
// variable, is never affected.

export const BETA_COOKIE = 'kcc_beta_access';

export function betaPassword() {
  return process.env.BETA_PASSWORD || '';
}

// The cookie holds a hash of the password, never the password itself, and
// changing the password logs everyone out.
export async function betaToken(password: string) {
  const data = new TextEncoder().encode(`kcc-beta:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
}

// Only same-site paths, so the login can't bounce visitors elsewhere.
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
}
