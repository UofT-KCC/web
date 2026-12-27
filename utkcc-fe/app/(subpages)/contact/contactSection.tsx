'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SocialIcon, socialLinks } from '@/components/footerContactInfo';
import type { DeptQna } from '@/data/dept-qna-data';
import ContactPanel, { topics } from './contactPanel';

// Only the channels people can actually message; YouTube and LinkedIn stay in
// the footer.
const dmChannels = [
  { icon: 'instagram', handle: '@utkcc_' },
  { icon: 'facebook', handle: 'UTKCC 그룹' },
] as const;

// Owns the selected recipient so the headline can follow the tab.
export default function ContactSection({ qnaList }: { qnaList: DeptQna[] }) {
  const [activeId, setActiveId] = useState(topics[0].id);
  const active = topics.find(t => t.id === activeId) ?? topics[0];

  // /contact#qna (or another topic id) opens that tab, so the chatbot and
  // other pages can link straight to it.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (topics.some(t => t.id === id)) setActiveId(id);
  }, []);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 pt-10 sm:px-6 md:px-2 lg:px-0 xl:px-10 lg:pb-32 lg:pt-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-0 xl:gap-x-16">
        {/* intro */}
        <header className="text-left lg:col-start-1 lg:row-start-1 lg:pt-4">
          <p className="text-xl font-bold capitalize text-kcc-theme">Contact</p>
          <h1 className="mt-5 break-keep text-[2.5rem] font-bold leading-[1.08] tracking-tight text-black md:text-5xl lg:text-intro xl:text-6xl">
            궁금한 건
            <span className="block whitespace-nowrap">
              <span
                key={active.id}
                className="inline-block animate-[menu-panel-in_260ms_cubic-bezier(0.22,1,0.36,1)] text-kcc-theme motion-reduce:animate-none"
              >
                {active.headline}
              </span>
            </span>
          </h1>
          <p className="mt-6 max-w-md break-keep text-sm leading-relaxed text-kcc-gray lg:text-base">
            행사, 멤버십, 후원까지. 받는 사람을 고르면 가장 잘 답해줄 담당자를
            알려드려요.
          </p>
        </header>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ContactPanel
            activeId={activeId}
            onSelect={setActiveId}
            qnaList={qnaList}
          />
        </div>

        {/* other channels: below the panel on mobile, under the intro on desktop */}
        <div className="max-w-md border-t border-slate-200 pt-6 text-left lg:col-start-1 lg:row-start-2 lg:mt-10 lg:self-start">
          <p className="text-xs font-semibold text-slate-500">
            이메일 대신 DM이 편하다면
          </p>
          <ul className="mt-3 divide-y divide-slate-200/80 border-y border-slate-200/80">
            {dmChannels.map(({ icon, handle }) => {
              const social = socialLinks.find(link => link.icon === icon);
              if (!social) return null;
              return (
                <li key={icon}>
                  <Link
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 py-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef3fa] text-kcc-theme">
                      <SocialIcon name={icon} className="h-[18px] w-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-900 transition-colors group-hover:text-kcc-theme">
                        {social.label}
                      </span>
                      <span className="block text-xs text-slate-400">
                        {handle}
                      </span>
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-kcc-theme"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 14 14 6M7.5 6H14v6.5" />
                    </svg>
                    <span className="sr-only">(새 탭에서 열림)</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </main>
  );
}
