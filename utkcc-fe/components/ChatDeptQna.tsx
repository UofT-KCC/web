'use client';

import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { qnaDepts, type DeptQna } from '@/data/dept-qna-data';
import {
  DEPT_QUESTION_MAX,
  deptFormReady,
  deptName,
  searchQna,
} from '@/lib/deptQna';

type Lang = 'ko' | 'en';

const ALL = 'all';

const copy = {
  ko: {
    back: '채팅으로',
    title: '부서에 질문하기',
    all: '전체',
    search: '답변된 질문 검색',
    clear: '검색어 지우기',
    loading: '답변을 불러오는 중…',
    loadError: '답변을 불러오지 못했어요. 질문은 그대로 보낼 수 있어요.',
    answered: '답변된 질문',
    results: '검색 결과',
    similar: '비슷한 질문에 이미 답했어요',
    noAnswers: '아직 답변된 질문이 없어요. 첫 질문을 남겨주세요.',
    noResults: '찾는 답이 없어요. 아래에서 직접 질문해보세요.',
    pickDept: '질문할 부서를 위에서 골라주세요',
    placeholder: (dept: string) => `${dept}에 궁금한 점을 적어주세요`,
    notReady: '질문 받기를 준비하고 있어요.',
    note: '익명이에요. 개인정보는 적지 말아주세요.',
    send: '보내기',
    sending: '보내는 중…',
    error: '보내지 못했어요. 잠시 후 다시 시도해주세요.',
    sentTitle: (dept: string) => `${dept}에 질문을 전달했어요`,
    sentBody: '답변이 올라오면 이 목록에서 볼 수 있어요.',
    another: '다른 질문하기',
  },
  en: {
    back: 'Back to chat',
    title: 'Ask a department',
    all: 'All',
    search: 'Search answered questions',
    clear: 'Clear search',
    loading: 'Loading answers…',
    loadError: "Couldn't load answers. You can still send a question.",
    answered: 'Answered questions',
    results: 'Results',
    similar: 'Similar questions already answered',
    noAnswers: 'No answered questions yet. Be the first to ask.',
    noResults: 'No answer yet. Ask the department below.',
    pickDept: 'Pick a department above first',
    placeholder: (dept: string) => `Ask ${dept} anything`,
    notReady: 'Questions open soon.',
    note: "It's anonymous. Please leave out personal details.",
    send: 'Send',
    sending: 'Sending…',
    error: "Couldn't send. Please try again in a moment.",
    sentTitle: (dept: string) => `Sent to ${dept}`,
    sentBody: 'Once answered, it shows up in this list.',
    another: 'Ask another',
  },
};

/**
 * The chatbot's department Q&A: pick a department, look through what it has
 * already answered (with search, and with questions like the one being typed
 * floated to the top), then send an anonymous question if nothing answers it.
 */
export default function ChatDeptQna({
  lang,
  initialDept,
  qnaList,
  loadError,
  leaving = false,
  onBack,
  onSend,
}: {
  lang: Lang;
  initialDept: string | null;
  /** null while loading */
  qnaList: DeptQna[] | null;
  loadError: boolean;
  /** True while the view plays its exit, just before it closes. */
  leaving?: boolean;
  onBack: () => void;
  /** Sends the question; throws if it couldn't. */
  onSend: (deptKey: string, question: string) => Promise<void>;
}) {
  const t = copy[lang];
  const [dept, setDept] = useState<string>(initialDept ?? ALL);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  // Opened on a department further along the row (Socials, say): scroll the
  // row so its chip is in view.
  useEffect(() => {
    const row = pickerRef.current;
    const chip = row?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (!row || !chip) return;
    row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
  }, []);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>(
    'idle',
  );

  const inDept = useMemo(
    () => (qnaList ?? []).filter(q => dept === ALL || q.dept === dept),
    [qnaList, dept],
  );

  // A typed search wins. Otherwise the question being written works as one,
  // so an answer that already covers it shows up before it's sent.
  const searching = search.trim().length > 0;
  const fromSearch = searchQna(inDept, search);
  const fromDraft = searchQna(inDept, draft);
  const showSimilar =
    !searching && fromDraft.terms.length > 0 && fromDraft.results.length > 0;
  const { terms, results } = searching
    ? fromSearch
    : showSimilar
      ? fromDraft
      : { terms: [] as string[], results: inDept };

  const trimmed = draft.trim();
  const canWrite = deptFormReady && dept !== ALL;
  const canSend = canWrite && trimmed.length >= 5 && status !== 'sending';

  const pickDept = (key: string) => {
    setDept(key);
    if (status !== 'sending') setStatus('idle');
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSend) return;
    setStatus('sending');
    try {
      await onSend(dept, trimmed);
      setDraft('');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const listLabel = searching
    ? t.results
    : showSimilar
      ? t.similar
      : t.answered;

  return (
    <div
      className={`flex min-h-0 flex-1 flex-col motion-reduce:animate-none ${
        leaving
          ? 'pointer-events-none animate-[utkccQnaOut_170ms_cubic-bezier(0.4,0,1,1)_forwards]'
          : 'animate-[utkccQnaIn_260ms_cubic-bezier(0.22,1,0.36,1)]'
      }`}
    >
      {/* Slides in from the right like a page pushed onto the chat, and back
          out the same way. */}
      <style>{`
        @keyframes utkccQnaIn {
          from { opacity: 0; transform: translateX(14px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes utkccQnaOut {
          from { opacity: 1; transform: translateX(0); }
          to { opacity: 0; transform: translateX(14px); }
        }
      `}</style>

      {/* Title row, department picker and search. */}
      <div className="border-b border-slate-100 px-4 pb-3 pt-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onBack}
            aria-label={t.back}
            className="-ml-1.5 flex h-7 w-7 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12.5 4.5 7 10l5.5 5.5" />
            </svg>
          </button>
          <h3 className="text-sm font-bold text-slate-950">{t.title}</h3>
        </div>

        {/* One scrolling row of departments, edge to edge. */}
        <div
          ref={pickerRef}
          role="radiogroup"
          aria-label={lang === 'ko' ? '부서' : 'Department'}
          className="-mx-4 mt-2.5 flex gap-1.5 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {[{ key: ALL }, ...qnaDepts].map(({ key }) => {
            const selected = key === dept;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => pickDept(key)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)] ${
                  selected
                    ? 'bg-kcc-theme text-white'
                    : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200 hover:text-kcc-theme'
                }`}
              >
                {key === ALL ? t.all : deptName(key, lang)}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center gap-2 rounded-full bg-slate-100/80 px-3 py-1.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-[rgba(5,60,140,0.25)]">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-3.5 w-3.5 shrink-0 text-slate-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="9" cy="9" r="5.5" />
            <path d="m13.5 13.5 3 3" />
          </svg>
          {/* 16px on phones so iOS doesn't zoom, drawn at 13px. */}
          <div className="min-w-0 flex-1 overflow-hidden">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label={t.search}
              placeholder={t.search}
              className="w-[123.077%] origin-left scale-[0.8125] border-0 bg-transparent p-0 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 sm:w-full sm:scale-100 sm:text-xs [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
          {searching && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t.clear}
              className="shrink-0 text-slate-400 hover:text-slate-700"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="m6 6 8 8M14 6l-8 8" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Answered questions. */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {qnaList === null ? (
          <p className="py-6 text-center text-xs text-slate-400">{t.loading}</p>
        ) : (
          <>
            {loadError && (
              <p className="mb-2 break-keep text-[11px] text-slate-400">
                {t.loadError}
              </p>
            )}
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
              {listLabel}
              <span className="rounded-full bg-slate-100 px-1.5 py-px tabular-nums text-slate-500">
                {results.length}
              </span>
            </p>
            {results.length > 0 ? (
              <div className="mt-1.5 divide-y divide-slate-100">
                {results.map(qna => (
                  <details
                    key={`${qna.dept}-${qna.question}`}
                    className="group py-0.5"
                  >
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-3 py-2.5 text-[13px] font-semibold leading-snug text-slate-900 transition hover:text-kcc-theme [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 break-keep">
                        {dept === ALL && (
                          <span className="mr-1.5 inline-block rounded bg-[#eef3fa] px-1.5 py-px align-[1px] text-[10px] font-bold text-kcc-theme">
                            {deptName(qna.dept, lang)}
                          </span>
                        )}
                        {highlight(qna.question, terms)}
                      </span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-45"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      >
                        <path d="M10 4v12M4 10h12" />
                      </svg>
                    </summary>
                    <p className="whitespace-pre-line break-keep pb-3 text-[13px] leading-relaxed text-slate-600">
                      {highlight(qna.answer, terms)}
                    </p>
                  </details>
                ))}
              </div>
            ) : (
              <p className="mt-2 break-keep text-xs text-slate-400">
                {searching ? t.noResults : t.noAnswers}
              </p>
            )}
          </>
        )}
      </div>

      {/* Question composer, or the confirmation once one is sent. */}
      <div className="border-t border-slate-100 px-3 pb-3 pt-2.5">
        {status === 'sent' ? (
          <div role="status" className="rounded-2xl bg-[#eef3fa] px-4 py-3.5">
            <p className="text-[13px] font-bold text-kcc-theme">
              {t.sentTitle(deptName(dept, lang))}
            </p>
            <p className="mt-1 break-keep text-xs leading-relaxed text-slate-600">
              {t.sentBody}
            </p>
            <div className="mt-2.5 flex gap-3 text-xs font-bold text-kcc-theme">
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="underline-offset-2 hover:underline"
              >
                {t.another}
              </button>
              <button
                type="button"
                onClick={onBack}
                className="underline-offset-2 hover:underline"
              >
                {t.back}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="rounded-2xl border border-slate-200 bg-white transition focus-within:border-[rgba(5,60,140,0.45)] focus-within:ring-4 focus-within:ring-[rgba(5,60,140,0.08)]">
              {/* Phones get a 16px field (no iOS zoom) scaled to 13px; the
                  negative margin takes back the space the scale leaves. */}
              <div className="overflow-hidden rounded-t-2xl">
                <textarea
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  maxLength={DEPT_QUESTION_MAX}
                  disabled={!canWrite}
                  aria-label={t.title}
                  placeholder={
                    !deptFormReady
                      ? t.notReady
                      : dept === ALL
                        ? t.pickDept
                        : t.placeholder(deptName(dept, lang))
                  }
                  className="-mb-3 block h-16 w-[123.077%] origin-top-left scale-[0.8125] resize-none border-0 bg-transparent px-[17px] pb-1 pt-3 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed sm:mb-0 sm:h-[60px] sm:w-full sm:scale-100 sm:px-3.5 sm:text-[13px]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pl-3.5">
                <p className="min-w-0 break-keep text-[10px] leading-snug text-slate-400">
                  {t.note}
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  {draft.length > 0 && (
                    <span className="text-[10px] tabular-nums text-slate-400">
                      {draft.length}/{DEPT_QUESTION_MAX}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={!canSend}
                    className="rounded-full bg-kcc-theme px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-kcc-theme-darker focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.25)] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-300"
                  >
                    {status === 'sending' ? t.sending : t.send}
                  </button>
                </div>
              </div>
            </div>
            {status === 'error' && (
              <p
                role="alert"
                className="mt-2 text-[11px] font-semibold text-red-600"
              >
                {t.error}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

// Marks the searched words inside a question or answer.
function highlight(text: string, terms: string[]) {
  if (!terms.length) return text;
  const escaped = terms
    .slice()
    .sort((a, b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(${escaped.join('|')})`, 'gi');
  return text.split(re).map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded-sm bg-[#dfe9f8] px-px text-inherit">
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );
}
