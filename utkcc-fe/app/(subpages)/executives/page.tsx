import { Metadata } from 'next';
import Link from 'next/link';
import DeptNav from './deptNav';
import {
  getDeptExecCells,
  getExecutives,
  type ExecInfo,
} from './executiveCards';
import { deptDescriptions, deptList } from '@/data/executives-data';
import { KCC_TH_NOW } from '@/data/change-annually-data';

export const metadata: Metadata = {
  title: 'Executives',
};

// Every department is listed one after another, so the whole team reads in a
// single scroll.
export default function Executives() {
  const executives = getExecutives();
  const depts = deptList.map(dept => ({
    dept,
    id: deptAnchor(dept),
    label: deptLabel(dept),
  }));

  return (
    <div className="w-full px-1 lg:px-0">
      <header id="executives" className="text-center">
        <p className="text-xl font-bold text-kcc-theme">Executives</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-black sm:text-4xl lg:mt-4 lg:text-6xl">
          UTKCC {KCC_TH_NOW}기 <span className="text-kcc-theme">임원진</span>
        </h1>
        <Link
          href="/contact#qna"
          className="group mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#eef3fa] px-3.5 py-1.5 text-xs font-semibold text-kcc-theme ring-1 ring-inset ring-[rgba(5,60,140,0.15)] transition hover:bg-[#e3ebf7] focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)] lg:mt-6 lg:text-[13px]"
        >
          <ChatIcon />
          궁금한 점은 부서별 Q&amp;A에서 익명으로
          <span
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      </header>

      <DeptNav
        depts={depts.map(({ dept, id, label }) => ({
          id,
          label: shortLabels[dept] ?? label,
        }))}
      />

      <div className="divide-y divide-gray-200">
        {depts.map(({ dept, id, label }, i) => {
          const members = executives[dept] ?? [];
          // The presidents' entry is a general intro, not about the
          // presidents themselves, so that section shows only its members.
          const description = i === 0 ? undefined : deptDescriptions[dept];

          return (
            <section
              key={dept}
              id={id}
              aria-labelledby={`${id}-title`}
              className="scroll-mt-[calc(124px+env(safe-area-inset-top))] pb-12 pt-10 text-center lg:scroll-mt-[132px] lg:pb-16 lg:pt-12"
            >
              {/* The Q&A pill hangs off the title's right on laptops, so the
                  title stays centred and the section gets no taller. Phones
                  put it under the title. */}
              <div className="relative mx-auto flex w-fit flex-col items-center">
                <h2
                  id={`${id}-title`}
                  className="text-2xl font-bold capitalize tracking-tight text-slate-950 lg:text-4xl"
                >
                  {label}
                </h2>
                {i !== 0 && (
                  <Link
                    href={`/contact?dept=${id}#qna`}
                    aria-label={`${shortLabels[dept] ?? label}에 익명으로 질문하기`}
                    className="group mt-2.5 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#eef3fa] px-3 py-1 text-[11px] font-semibold text-kcc-theme ring-1 ring-inset ring-[rgba(5,60,140,0.15)] transition hover:bg-[#e3ebf7] focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)] lg:absolute lg:left-full lg:top-1/2 lg:ml-4 lg:mt-0 lg:-translate-y-1/2 lg:text-xs"
                  >
                    <ChatIcon />
                    질문하기
                  </Link>
                )}
              </div>
              {description && (
                <div className="mx-auto mt-4 max-w-2xl break-keep text-sm leading-relaxed text-kcc-gray lg:mt-5 lg:text-[15px]">
                  {description.paragraphs.map(paragraph => (
                    <p key={paragraph} className="mb-3 last:mb-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              {portraitDepts.has(dept) ? (
                <div className="mt-8 space-y-8 lg:mt-10 lg:space-y-12">
                  {groupByRole(members).map(row => (
                    <div
                      key={row[0].id}
                      className="mx-auto flex max-w-[1032px] flex-wrap justify-center gap-x-3 gap-y-7 sm:gap-x-6 lg:gap-y-10"
                    >
                      {getDeptExecCells(row, 'portrait').map(cell => (
                        <div
                          key={cell.key}
                          className="w-[calc(50%-6px)] sm:w-[220px] lg:w-[240px]"
                        >
                          {cell}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-8 space-y-6 lg:space-y-8">
                  {groupByRole(members).map(row => (
                    <div
                      key={row[0].id}
                      className="mx-auto flex flex-wrap justify-center gap-3 lg:gap-4"
                      style={{ maxWidth: rowMaxWidth(row.length) }}
                    >
                      {getDeptExecCells(row, 'badge').map(cell => (
                        <div
                          key={cell.key}
                          className="w-full max-w-[360px] sm:w-[360px]"
                        >
                          {cell}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

// Members sit in one centred row per role, so an odd number of directors or a
// lone intern lines up in the middle instead of trailing off to the left.
const roleOrder = ['president', 'director', 'manager', 'intern'];

// Trying a plain photo-on-top portrait for these departments; the rest keep
// the ID badge.
const portraitDepts = new Set(['academics', 'corporate relations']);

// Members show as landscape ID badges. A role with more than three people
// splits into even rows (4 → 2 + 2, 5 → 3 + 2) instead of leaving one
// badge alone on the last line.
const badgeWidth = 360;
const badgeGap = 16;

function rowMaxWidth(count: number) {
  const perRow = Math.ceil(count / Math.ceil(count / 3));
  return perRow * badgeWidth + (perRow - 1) * badgeGap;
}

function roleRank(position: string) {
  const role = position.toLowerCase();
  const rank = roleOrder.findIndex(name => role.includes(name));
  return rank === -1 ? roleOrder.length : rank;
}

function groupByRole(members: ExecInfo[]) {
  const rows = new Map<number, ExecInfo[]>();
  members.forEach(member => {
    const rank = roleRank(member.position);
    rows.set(rank, [...(rows.get(rank) ?? []), member]);
  });
  return Array.from(rows.keys())
    .sort((a, b) => a - b)
    .map(rank => rows.get(rank) as ExecInfo[]);
}

function deptAnchor(dept: string) {
  return dept.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
}

function deptLabel(dept: string) {
  return dept === 'social' ? 'socials' : dept;
}

// Shorter names for the department bar, so all of them fit on one line on a
// laptop. Section headings keep the full name.
const shortLabels: { [dept: string]: string } = {
  'corporate relations': 'CR',
  'information technology': 'IT',
  'marketing - poster': 'Poster',
  'marketing - video': 'Video',
};

// Speech bubble for the Q&A links.
function ChatIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    >
      <path d="M4 4.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3H4A1.5 1.5 0 0 1 2.5 13V6A1.5 1.5 0 0 1 4 4.5Z" />
    </svg>
  );
}
