'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { deptDescriptions } from '@/data/executives-data';
import {
  deptQnaList,
  deptQuestionForm,
  qnaDepts,
} from '@/data/dept-qna-data';

const MAX_LENGTH = 500;
const formReady = Boolean(
  deptQuestionForm.action &&
    deptQuestionForm.departmentEntry &&
    deptQuestionForm.questionEntry,
);

/**
 * Per-department FAQ with an anonymous question box. Questions go to a Google
 * Form (no name or email is collected); answered ones are added to
 * data/dept-qna-data.ts and show up here.
 */
export default function DeptQna() {
  const [deptKey, setDeptKey] = useState(qnaDepts[0].key);

  // /contact?dept=<slug>#qna opens on that department, so each section of
  // the executives page can link to its own Q&A.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('dept');
    const match = qnaDepts.find(d => deptSlug(d.key) === slug);
    if (match) setDeptKey(match.key);
  }, []);
  const dept = qnaDepts.find(d => d.key === deptKey) ?? qnaDepts[0];
  const faqs = deptQnaList.filter(qna => qna.dept === dept.key);
  const intro =
    dept.key === 'general'
      ? '지원 시기나 방법처럼 특정 부서에 정해지지 않은 질문은 여기에 남겨주세요.'
      : deptDescriptions[dept.key]?.paragraphs[0];

  return (
    <div className="mt-7 border-t border-slate-200/80 pt-6">
      <p className="text-xs font-semibold text-slate-500">어느 부서가 궁금한가요?</p>
      <div
        role="radiogroup"
        aria-label="부서"
        className="mt-3 flex flex-wrap gap-1.5"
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
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)] ${
                selected
                  ? 'bg-[#eef3fa] text-kcc-theme ring-1 ring-[rgba(5,60,140,0.3)]'
                  : 'text-slate-500 ring-1 ring-slate-200 hover:text-kcc-theme hover:ring-[rgba(5,60,140,0.3)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div key={dept.key} className="animate-[contact-fade_300ms_ease-out]">
        {intro && (
          <p className="mt-5 break-keep text-sm leading-relaxed text-slate-600">
            {intro}
            {dept.key !== 'general' && (
              <>
                {' '}
                <Link
                  href={`/executives#${dept.key.replace(/[^a-z0-9]+/gi, '-')}`}
                  className="whitespace-nowrap font-semibold text-kcc-theme underline-offset-2 hover:underline"
                >
                  임원진 보기 →
                </Link>
              </>
            )}
          </p>
        )}

        <h3 className="mt-7 text-sm font-bold text-slate-900">
          자주 묻는 질문
        </h3>
        {faqs.length > 0 ? (
          <div className="mt-2 divide-y divide-slate-200/80 border-y border-slate-200/80">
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
          <p className="mt-2 rounded-xl bg-slate-50 px-4 py-3.5 text-sm text-slate-500">
            아직 답변된 질문이 없어요. 첫 질문을 남겨주세요.
          </p>
        )}

        <QuestionForm deptLabel={dept.label} />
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
        className="mt-7 rounded-xl bg-[#eef3fa] px-5 py-5 text-sm text-slate-700"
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
    <form onSubmit={submit} className="mt-7">
      <label
        htmlFor="dept-question"
        className="text-sm font-bold text-slate-900"
      >
        {deptLabel}에 익명으로 질문하기
      </label>
      <textarea
        id="dept-question"
        value={question}
        onChange={event => setQuestion(event.target.value)}
        maxLength={MAX_LENGTH}
        rows={4}
        disabled={!formReady}
        placeholder="예: 인턴은 어떤 일을 하나요? 지원할 때 준비하면 좋은 게 있나요?"
        className="mt-2 block w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[rgba(5,60,140,0.5)] focus:outline-none focus:ring-4 focus:ring-[rgba(5,60,140,0.1)] disabled:cursor-not-allowed disabled:bg-slate-50"
      />
      <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="break-keep text-xs leading-relaxed text-slate-400">
          {formReady
            ? '이름이나 이메일은 받지 않아요. 답변은 이 페이지에 공개되니 개인정보는 적지 말아주세요.'
            : '질문 받기를 준비하고 있어요. 조금만 기다려주세요.'}
        </p>
        <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
          <span className="text-xs tabular-nums text-slate-400">
            {question.length}/{MAX_LENGTH}
          </span>
          <button
            type="submit"
            disabled={!formReady || trimmed.length < 5 || status === 'sending'}
            className="rounded-full bg-kcc-theme px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-kcc-theme-darker focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.25)] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {status === 'sending' ? '보내는 중…' : '익명으로 보내기'}
          </button>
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
