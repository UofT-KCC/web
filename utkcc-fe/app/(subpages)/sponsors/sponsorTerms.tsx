'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { SponsorTerm } from '@/data/sponsors-data';

/**
 * "이용 조건" on the back of a ticket, for perks with more rules than fit on
 * the ticket (branches, excluded menu items, how to show the card). Opens a
 * small sheet with the full list.
 */
export default function SponsorTermsButton({
  name,
  discount,
  discountScope,
  benefitNote,
  benefitDetail,
  terms,
}: {
  name: string;
  discount?: string;
  discountScope?: string;
  benefitNote?: string;
  benefitDetail?: string;
  terms: SponsorTerm[];
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-1 text-xs font-bold text-white underline decoration-white/40 underline-offset-4 transition hover:decoration-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        이용 조건
        <span aria-hidden="true">→</span>
      </button>
      {open &&
        createPortal(
          <TermsSheet
            name={name}
            discount={discount}
            discountScope={discountScope}
            benefitNote={benefitNote}
            benefitDetail={benefitDetail}
            terms={terms}
            onClose={close}
          />,
          document.body,
        )}
    </>
  );
}

function TermsSheet({
  name,
  discount,
  discountScope,
  benefitNote,
  benefitDetail,
  terms,
  onClose,
}: {
  name: string;
  discount?: string;
  discountScope?: string;
  benefitNote?: string;
  benefitDetail?: string;
  terms: SponsorTerm[];
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    // React events bubble out of a portal to the ticket, which flips on
    // click, so they stop here.
    <div
      className="fixed inset-0 z-[10000] flex items-end justify-center bg-black/35 backdrop-blur-sm animate-[sponsor-terms-fade_200ms_ease-out] sm:items-center sm:px-4"
      onClick={event => {
        event.stopPropagation();
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sponsor-terms-title"
        onClick={event => event.stopPropagation()}
        className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-[0_24px_70px_rgba(5,60,140,0.28)] animate-[sponsor-terms-in_280ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none sm:max-w-md sm:rounded-2xl"
      >
        <style>{`
          @keyframes sponsor-terms-fade { from { opacity: 0; } to { opacity: 1; } }
          @keyframes sponsor-terms-in {
            from { opacity: 0; transform: translateY(16px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        {/* The perk, as on the back of the ticket. */}
        <div className="relative bg-kcc-theme px-6 pb-5 pt-6 text-white">
          <p className="text-[11px] font-bold tracking-[0.16em] text-white/60">
            {name.toUpperCase()}
          </p>
          <h2
            id="sponsor-terms-title"
            className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1 leading-none"
          >
            {discount && (
              <span className="text-4xl font-bold tracking-tight">
                {discount}
              </span>
            )}
            <span className="text-sm font-bold tracking-[0.3em] text-white/70">
              {discount ? 'OFF' : '이용 조건'}
            </span>
            {discount && discountScope && (
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-white/80">
                {discountScope}
              </span>
            )}
          </h2>
          {benefitNote && (
            <p className="mt-2.5 break-keep text-sm font-bold text-white/90">
              {benefitNote}
            </p>
          )}
          {benefitDetail && (
            <p className="mt-0.5 break-keep text-[13px] leading-snug text-white/70">
              {benefitDetail}
            </p>
          )}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="이용 조건 닫기"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white hover:text-kcc-theme focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="m6 6 8 8M14 6l-8 8" />
            </svg>
          </button>
          {/* The ticket's perforation along the bottom edge. */}
          <span
            aria-hidden="true"
            className="absolute inset-x-5 bottom-0 border-t-[1.5px] border-dashed border-white/25"
          />
        </div>

        <dl className="divide-y divide-slate-100 overflow-y-auto px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {terms.map(({ label, important, text, items, excluded }) => (
            <div key={label} className="py-4">
              <dt className="text-[11px] font-bold text-slate-400">{label}</dt>
              {items && (
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {items.map(item => (
                    <span
                      key={item}
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        excluded
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-[#eef2f8] text-kcc-theme'
                      }`}
                    >
                      {item}
                    </span>
                  ))}
                </dd>
              )}
              {/* Gmarket Sans Bold turns heavy in small Korean text, so the rule
                  that matters stands out by colour instead of weight. */}
              {important && (
                <dd className="mt-1.5 break-keep text-sm font-medium leading-relaxed text-kcc-theme">
                  {important}
                </dd>
              )}
              {text && (
                <dd
                  className={`break-keep leading-relaxed ${
                    important
                      ? 'mt-1 text-[13px] text-slate-500'
                      : `text-sm text-slate-700 ${items ? 'mt-2' : 'mt-1'}`
                  }`}
                >
                  {text}
                </dd>
              )}
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
