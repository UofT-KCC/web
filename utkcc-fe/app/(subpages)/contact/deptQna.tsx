'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { deptDescriptions } from '@/data/executives-data';
import {
  deptQuestionForm,
  qnaDepts,
  type DeptQna as DeptQnaItem,
} from '@/data/dept-qna-data';

const MAX_LENGTH = 500;
const formReady = Boolean(
  deptQuestionForm.action &&
    deptQuestionForm.departmentEntry &&
    deptQuestionForm.questionEntry,
);

/**
 * Per-department FAQ with an anonymous question box. Questions go to a Google
 * Form (no name or email is collected). Answers come from
 * data/dept-qna-data.ts and from the rows directors publish in the form's
 * Google Sheet (see lib/deptQnaSheet.ts).
 */
export default function DeptQna({ qnaList }: { qnaList: DeptQnaItem[] }) {
  const [deptKey, setDeptKey] = useState(qnaDepts[0].key);

  // /contact?dept=<slug>#qna opens on that department, so each section of
  // the executives page can link to its own Q&A.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('dept');
    const match = qnaDepts.find(d => deptSlug(d.key) === slug);
    if (match) setDeptKey(match.key);
  }, []);
  const dept = qnaDepts.find(d => d.key === deptKey) ?? qnaDepts[0];
  const faqs = qnaList.filter(qna => qna.dept === dept.key);
  const intro =
    dept.key === 'general'
      ? '지원 시기나 방법처럼 특정 부서에 정해지지 않은 질문은 여기에 남겨주세요.'
      : deptDescriptions[dept.key]?.paragraphs[0];

  return (
    <div className="mt-7">
      {/* Nine departments in an even 3 × 3 grid, so the picker never wraps
          into a ragged second line. */}
      <div
        role="radiogroup"
        aria-label="부서"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100/80 p-1"
      >
        {qnaDepts.map(({ key, label }) => {
          const selected = key === dept.key;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setDeptKey(key)}
              className={`rounded-xl px-2 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)] sm:text-[13px] ${
                selected
                  ? 'bg-white text-kcc-theme shadow-[0_1px_3px_rgba(15,23,42,0.12)]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div key={dept.key} className="animate-[contact-fade_300ms_ease-out]">
        <div className="mt-7 flex items-baseline justify-between gap-4">
          <h3 className="text-lg font-bold tracking-tight text-slate-950">
            {dept.key === 'general' ? '공통 · 지원' : dept.label}
          </h3>
          {dept.key !== 'general' && (
            <Link
              href={`/executives#${deptSlug(dept.key)}`}
              className="shrink-0 text-xs font-semibold text-kcc-theme underline-offset-2 hover:underline"
            >
              임원진 보기 →
            </Link>
          )}
        </div>
        {intro && (
          <p className="mt-1.5 break-keep text-[13px] leading-relaxed text-slate-500">
            {intro}
          </p>
        )}

        <QuestionForm deptLabel={dept.label} />

        <div className="mt-9">
          <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            자주 묻는 질문
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-500">
              {faqs.length}
            </span>
          </h4>
          {faqs.length > 0 ? (
            <div className="mt-2 divide-y divide-slate-200/80 border-t border-slate-200/80">
              {faqs.map(({ question, answer }) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-sm font-semibold text-slate-900 transition hover:text-kcc-theme [&::-webkit-details-marker]:hidden">
                    <span className="break-keep">{question}</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className="mt-0.5 h-4 w-4 shrink-0 fill-none text-slate-400 transition-transform duration-200 group-open:rotate-45"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M10 4v12M4 10h12" strokeLinecap="round" />
                    </svg>
                  </summary>
                  <p className="-mt-1 whitespace-pre-line break-keep pb-4 text-sm leading-relaxed text-slate-600">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          ) : (
            <p className="mt-2 break-keep text-[13px] text-slate-400">
              아직 답변된 질문이 없어요. 첫 질문을 남겨주세요.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function deptSlug(key: string) {
  return key.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
}

function QuestionForm({ deptLabel }: { deptLabel: string }) {
  const [question, setQuestion] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>(
    'idle',
  );
  const trimmed = question.trim();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!formReady || trimmed.length < 5 || status === 'sending') return;
    setStatus('sending');
    try {
      // Google Forms doesn't allow reading the response cross-origin, so a
      // request that goes out without a network error counts as sent.
      await fetch(deptQuestionForm.action, {
        method: 'POST',
        mode: 'no-cors',
        body: new URLSearchParams({
          [deptQuestionForm.departmentEntry]: deptLabel,
          [deptQuestionForm.questionEntry]: trimmed,
        }),
      });
      setQuestion('');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div
        role="status"
        className="mt-5 rounded-2xl bg-[#eef3fa] px-5 py-5 text-sm text-slate-700"
      >
        <p className="font-semibold text-kcc-theme">질문이 전달됐어요.</p>
        <p className="mt-1 break-keep leading-relaxed">
          부서에서 답변을 준비하면 이 페이지의 자주 묻는 질문에 올라와요.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-3 text-xs font-semibold text-kcc-theme underline-offset-2 hover:underline"
        >
          다른 질문하기
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-5">
      <label htmlFor="dept-question" className="sr-only">
        {deptLabel}에 익명으로 질문하기
      </label>
      {/* One composer box: the note, counter and send button sit inside it. */}
      <div className="rounded-2xl border border-slate-200 bg-white transition focus-within:border-[rgba(5,60,140,0.45)] focus-within:ring-4 focus-within:ring-[rgba(5,60,140,0.08)]">
        <textarea
          id="dept-question"
          value={question}
          onChange={event => setQuestion(event.target.value)}
          maxLength={MAX_LENGTH}
          rows={3}
          disabled={!formReady}
          placeholder="궁금한 점을 자유롭게 남겨주세요"
          className="block w-full resize-none rounded-t-2xl border-0 bg-transparent px-4 pb-2 pt-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed"
        />
        <div className="flex items-center justify-between gap-3 px-3 pb-3 pl-4">
          <p className="min-w-0 break-keep text-[11px] leading-snug text-slate-400">
            {formReady
              ? '이름·이메일은 받지 않아요. 개인정보는 적지 말아주세요.'
              : '질문 받기를 준비하고 있어요.'}
          </p>
          <div className="flex shrink-0 items-center gap-2.5">
            <span className="text-[11px] tabular-nums text-slate-400">
              {question.length}/{MAX_LENGTH}
            </span>
            <button
              type="submit"
              disabled={!formReady || trimmed.length < 5 || status === 'sending'}
              className="rounded-full bg-kcc-theme px-4 py-2 text-xs font-semibold text-white transition hover:bg-kcc-theme-darker focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.25)] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {status === 'sending' ? '보내는 중…' : '보내기'}
            </button>
          </div>
        </div>
      </div>
      {status === 'error' && (
        <p role="alert" className="mt-3 text-xs font-semibold text-red-600">
          보내지 못했어요. 인터넷 연결을 확인하고 다시 시도해주세요.
        </p>
      )}
    </form>
  );
}
