'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRightIcon, courseMapOrderForm } from './resourcesShowcase';

// The parts of a course map page, each with the area it covers on the
// RSM100 sample (top/height as a % of the image). Re-measure if the sample
// image is replaced.
const parts = [
  {
    title: '과목 기본 정보',
    body: '선수과목, Breadth 요건, 대면 수업 여부와 담당 교수님을 먼저 확인해요.',
    top: 5,
    height: 9.6,
  },
  {
    title: '7가지 수업 평가',
    body: '난이도와 Course Load부터 교수님의 설명·소통까지, 5단계 막대로 한눈에 비교해요.',
    top: 15.2,
    height: 28.8,
  },
  {
    title: '평가 비중 · 시험 형식',
    body: '퀴즈, 과제, 시험의 비중을 차트로 보고 중간·기말 문제 유형까지 확인해요.',
    top: 45.8,
    height: 21.4,
  },
  {
    title: '선배들의 총평과 고득점 팁',
    body: '교수님 평가와 전체 총평, 실제로 도움이 된 공부법을 선배들이 직접 적었어요.',
    top: 68.2,
    height: 27.6,
  },
];

// Resources page only: walks through what one course map page holds, with
// the matching area lit up on a real sample page.
export default function CourseMapDetails({
  onShowPackages,
}: {
  onShowPackages: () => void;
}) {
  const [active, setActive] = useState(0);
  const part = parts[active];

  return (
    <section
      id="course-map-details"
      aria-labelledby="course-map-details-heading"
      className="mx-auto scroll-mt-28 w-full max-w-[1040px] px-5 sm:px-6 lg:px-0"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-16">
        <figure className="mx-auto w-full max-w-[440px]">
          <div className="relative overflow-hidden rounded-md bg-white shadow-[0_30px_60px_-28px_rgba(3,40,100,.4)] ring-1 ring-black/10">
            <Image
              src="/assets/images/resources/course-map-rsm100.jpg"
              alt="RSM100 코스맵 샘플 페이지"
              width={1113}
              height={1444}
              sizes="(min-width: 1024px) 440px, 90vw"
              className="block h-auto w-full"
            />
            {/* Spotlight: the huge shadow dims everything outside the box. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[2.5%] rounded-md ring-2 ring-kcc-theme shadow-[0_0_0_9999px_rgba(255,255,255,0.62)] transition-[top,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ top: `${part.top}%`, height: `${part.height}%` }}
            >
              <span className="absolute -left-2.5 -top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-kcc-theme text-[10px] font-bold text-white">
                {active + 1}
              </span>
            </span>
          </div>
          <figcaption className="mt-4 text-center text-[11px] font-semibold tracking-[0.08em] text-slate-400">
            샘플 · RSM100H1 Introduction to Management
          </figcaption>
        </figure>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
            Inside the course map
          </p>
          <h2
            id="course-map-details-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            코스맵 한 페이지에 담긴 것
          </h2>
          <p className="mt-3 max-w-md break-keep text-[13px] leading-[1.75] text-slate-600">
            과목마다 한 페이지씩, 수강신청 전에 궁금한 것들을 같은 순서로
            정리했어요.
          </p>

          <ol className="mt-7 space-y-2">
            {parts.map((item, i) => {
              const isActive = i === active;
              return (
                <li key={item.title}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className={`flex w-full items-start gap-4 rounded-2xl px-4 py-3.5 text-left transition-colors duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-kcc-theme/20 ${
                      isActive ? 'bg-kcc-theme/[0.06]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors duration-300 ${
                        isActive
                          ? 'bg-kcc-theme text-white'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <span
                        className={`block text-sm font-bold transition-colors duration-300 ${
                          isActive ? 'text-kcc-theme' : 'text-slate-700'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-1 block break-keep text-[12.5px] leading-relaxed text-slate-500">
                        {item.body}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="mt-14 flex flex-col gap-5 rounded-[22px] border border-slate-200/70 bg-white p-6 shadow-[0_18px_46px_-30px_rgba(5,60,140,0.45)] sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="break-keep text-sm font-bold text-slate-900">
            Rotman Commerce 패키지에는 코스맵이 함께 포함돼요
          </p>
          <p className="mt-1 break-keep text-[12.5px] leading-relaxed text-slate-500">
            족보 패키지를 살 계획이라면 코스맵을 따로 구매하지 않아도 돼요.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={onShowPackages}
            className="rounded-full bg-slate-50 px-5 py-2.5 text-sm font-bold text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-100 hover:text-kcc-theme focus:outline-none focus-visible:ring-4 focus-visible:ring-kcc-theme/20"
          >
            패키지 보기
          </button>
          <Link
            href={courseMapOrderForm}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-kcc-theme px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-kcc-theme/25 transition hover:bg-kcc-theme-darker focus:outline-none focus-visible:ring-4 focus-visible:ring-kcc-theme/20"
          >
            코스맵 구매 문의
            <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              <ArrowUpRightIcon />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
