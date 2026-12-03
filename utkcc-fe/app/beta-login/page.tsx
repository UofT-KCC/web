import { Metadata } from 'next';
import Image from 'next/image';
import { safeNext } from '@/lib/betaGate';

export const metadata: Metadata = {
  title: 'Beta',
  robots: { index: false, follow: false },
};

export default function BetaLogin({
  searchParams,
}: {
  searchParams: { next?: string; error?: string };
}) {
  const next = safeNext(searchParams.next);
  const failed = searchParams.error === '1';

  return (
    <main className="flex min-h-[100svh] w-full items-center justify-center px-5">
      <form
        action="/api/beta-login"
        method="post"
        className="w-full max-w-sm rounded-[22px] border border-slate-200/70 bg-white p-7 text-center shadow-[0_18px_46px_-30px_rgba(5,60,140,0.45)]"
      >
        <Image
          src="/assets/images/logo-nav.png"
          alt="UTKCC"
          width={40}
          height={40}
          className="mx-auto h-10 w-auto"
        />
        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
          Beta preview
        </p>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
          비밀번호를 입력해 주세요
        </h1>
        <p className="mt-2 break-keep text-[13px] leading-relaxed text-slate-500">
          공개 전 미리 보는 UTKCC 웹사이트예요.
        </p>

        <input type="hidden" name="next" value={next} />
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          aria-label="비밀번호"
          aria-invalid={failed || undefined}
          placeholder="비밀번호"
          className={`mt-6 w-full rounded-full bg-slate-50 px-5 py-3 text-sm text-slate-900 ring-1 ring-inset outline-none transition focus:bg-white focus:ring-2 focus:ring-kcc-theme ${
            failed ? 'ring-red-300' : 'ring-slate-200'
          }`}
        />
        {failed && (
          <p role="alert" className="mt-2 text-xs font-semibold text-red-500">
            비밀번호가 맞지 않아요.
          </p>
        )}
        <button
          type="submit"
          className="mt-4 w-full rounded-full bg-kcc-theme px-5 py-3 text-sm font-bold text-white shadow-sm shadow-kcc-theme/25 transition hover:bg-kcc-theme-darker focus:outline-none focus-visible:ring-4 focus-visible:ring-kcc-theme/20"
        >
          들어가기
        </button>
      </form>
    </main>
  );
}
