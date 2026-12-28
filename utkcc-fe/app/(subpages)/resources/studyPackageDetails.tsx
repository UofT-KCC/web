'use client';

import Link from 'next/link';
import { useState } from 'react';
import { visiblePricing } from '@/data/study-package-data';
import {
  ArrowUpRightIcon,
  studyPackageInquiryLink,
  studyPackageTierOptions,
} from './resourcesShowcase';

// Every course that appears in at least one package, in a stable order.
const allCourses = Array.from(
  new Set(studyPackageTierOptions.flatMap(option => option.tier.courses)),
).sort((a, b) => a.localeCompare(b));

// Half/year course tiers list the courses you can buy one at a time, not a
// bundle.
const singleCourseKeys = new Set(['half', 'year']);

// Resources page only: pick a course and see every package that covers it.
// Built from study-package-data, so it stays right when prices or course
// lists change.
export default function StudyPackageDetails({
  onShowCourseMap,
}: {
  onShowCourseMap: () => void;
}) {
  const [course, setCourse] = useState(allCourses[0]);
  const matches = studyPackageTierOptions.filter(option =>
    option.tier.courses.includes(course),
  );

  return (
    <section
      id="study-package-details"
      aria-labelledby="study-package-details-heading"
      className="mx-auto w-full max-w-[1040px] scroll-mt-28 px-5 sm:px-6 md:px-2 lg:px-0"
    >
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
            Find your course
          </p>
          <h2
            id="study-package-details-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            내 과목이 족보에 있을까?
          </h2>
          <p className="mt-3 max-w-md break-keep text-[13px] leading-[1.75] text-slate-600">
            과목을 고르면 그 과목이 들어 있는 패키지와 가격을 바로 보여드려요.
          </p>

          <div
            role="group"
            aria-label="과목 선택"
            className="mt-7 flex flex-wrap gap-2"
          >
            {allCourses.map(code => {
              const isActive = code === course;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setCourse(code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-kcc-theme/20 ${
                    isActive
                      ? 'bg-kcc-theme text-white shadow-sm shadow-kcc-theme/30'
                      : 'bg-slate-50 text-slate-500 ring-1 ring-inset ring-slate-200 hover:bg-slate-100 hover:text-kcc-theme'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>
        </div>

        <div
          aria-live="polite"
          className="rounded-[22px] border border-slate-200/70 bg-white p-6 shadow-[0_18px_46px_-30px_rgba(5,60,140,0.45)] sm:p-7"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-kcc-theme/60">
            {matches.length}가지 방법
          </p>
          <h3 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            {course} 족보 받는 법
          </h3>

          <ul
            key={course}
            className="mt-5 animate-[menu-panel-in_220ms_cubic-bezier(0.22,1,0.36,1)] divide-y divide-slate-100 motion-reduce:animate-none"
          >
            {matches.map(({ key, label, tier }) => (
              <li
                key={key}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800">{label}</p>
                  <p className="mt-0.5 text-[11.5px] text-slate-400">
                    {singleCourseKeys.has(key)
                      ? '이 과목만 따로'
                      : `${tier.courses.length}과목 포함`}
                    {tier.footnote?.includes('코스맵') && ' · 코스맵 포함'}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  {visiblePricing(tier.pricing).map(price => (
                    <div
                      key={price.label}
                      className="min-w-[58px] rounded-lg bg-kcc-theme/[0.06] px-2.5 py-1.5 text-center ring-1 ring-inset ring-kcc-theme/10"
                    >
                      <p className="text-[7px] font-bold uppercase tracking-[0.14em] text-kcc-theme/55">
                        {price.label}
                      </p>
                      <p className="text-sm font-bold text-kcc-theme">
                        {price.price}
                      </p>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-14 flex flex-col gap-5 rounded-[22px] border border-slate-200/70 bg-white p-6 shadow-[0_18px_46px_-30px_rgba(5,60,140,0.45)] sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="break-keep text-sm font-bold text-slate-900">
            어떤 과목을 들을지 아직 고민 중이라면
          </p>
          <p className="mt-1 break-keep text-[12.5px] leading-relaxed text-slate-500">
            코스맵에서 선배들의 과목 후기와 평가 방식을 먼저 확인해 보세요.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={onShowCourseMap}
            className="rounded-full bg-slate-50 px-5 py-2.5 text-sm font-bold text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-100 hover:text-kcc-theme focus:outline-none focus-visible:ring-4 focus-visible:ring-kcc-theme/20"
          >
            코스맵 보기
          </button>
          <Link
            href={studyPackageInquiryLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-kcc-theme px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-kcc-theme/25 transition hover:bg-kcc-theme-darker focus:outline-none focus-visible:ring-4 focus-visible:ring-kcc-theme/20"
          >
            족보 구매 문의
            <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              <ArrowUpRightIcon />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
