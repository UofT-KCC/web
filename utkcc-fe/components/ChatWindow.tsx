'use client';

import React, { useEffect, useRef, useState } from 'react';
import kacyLogo from '@/public/assets/images/logo-nav.png';
import SantaHat from './season/santaHat';
import ChatDeptQna from '@/components/ChatDeptQna';
import type { DeptQna } from '@/data/dept-qna-data';
import { deptName, detectDeptQuestion, sendDeptQuestion } from '@/lib/deptQna';

type Lang = 'ko' | 'en';

export type ChatMsg = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ts: number;
};

type SourceLink = {
  title: string;
  url: string;
};

type ReplyPayload = {
  answer: string;
  sources?: SourceLink[];
  suggestions?: string[];
};

export type ChatWindowProps = {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onLangChange: (lang: Lang) => void;

  initialMessages?: ChatMsg[];

  sources?: SourceLink[];

  onRequestReply?: (args: {
    message: string;
    lang: Lang;
    history: Pick<ChatMsg, 'role' | 'content'>[];
  }) => Promise<ReplyPayload>;
};

const GREETING_ID = 'greeting';

const greetings: Record<Lang, string> = {
  ko: '안녕하세요! UTKCC 도우미 Kacy예요. 궁금한 걸 물어보면 사이트에서 바로 찾을 수 있는 링크와 함께 알려드릴게요 🙂',
  en: "Hi! I'm Kacy, UTKCC's helper. Ask me anything and I'll point you to the right page on the site 🙂",
};

const starters: Record<Lang, string[]> = {
  ko: [
    '멤버십은 어떻게 가입해요?',
    '제휴 매장 혜택이 궁금해요',
    '임원진 지원은 언제 해요?',
    '다가오는 이벤트 알려줘',
  ],
  en: [
    'How do I get a membership?',
    'What sponsor perks are there?',
    'When are exec applications?',
    'What events are coming up?',
  ],
};

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function hasHangul(text: string) {
  return /[\uAC00-\uD7A3]/.test(text);
}

function hasLatinLetters(text: string) {
  return /[A-Za-z]/.test(text);
}

function trimUrlPunctuation(url: string) {
  const match = url.match(/^(.*?)([.,!?;:]*)$/);
  return {
    url: match?.[1] ?? url,
    trailing: match?.[2] ?? '',
  };
}

function renderRichInline(text: string) {
  const parts: React.ReactNode[] = [];
  const re =
    /(\*\*(.+?)\*\*|\[([^\]]+)\]\s*\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<]+))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    const [full, , boldText, linkLabel, markdownUrl, bareUrl] = match;
    const start = match.index;

    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start));
    }

    if (boldText) {
      parts.push(
        <strong key={`b-${start}`} className="font-bold">
          {boldText}
        </strong>,
      );
    } else {
      const parsed = trimUrlPunctuation(markdownUrl ?? bareUrl);
      parts.push(
        <a
          key={`a-${start}`}
          href={parsed.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold underline underline-offset-2 [overflow-wrap:anywhere]"
        >
          {linkLabel ?? parsed.url}
        </a>,
      );
      if (parsed.trailing) parts.push(parsed.trailing);
    }

    lastIndex = start + full.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function renderMessageContent(text: string) {
  const normalized = String(text ?? '').replace(/\]\s*\n\s*\(/g, '](');
  const lines = normalized.split('\n');
  return lines.map((line, idx) => (
    <React.Fragment key={idx}>
      {renderRichInline(line)}
      {idx < lines.length - 1 ? <br /> : null}
    </React.Fragment>
  ));
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`Request failed: ${res.status} ${msg}`);
  }

  return (await res.json()) as T;
}

export default function ChatWindow({
  open,
  lang,
  onClose,
  onLangChange,
  initialMessages,
  sources,
  onRequestReply,
}: ChatWindowProps) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [localSources, setLocalSources] = useState<SourceLink[] | undefined>(
    sources,
  );
  const [followUps, setFollowUps] = useState<string[]>([]);

  // Department Q&A: which view is showing, the department a reply offered,
  // and the answered questions (loaded the first time the view opens).
  const [qnaView, setQnaView] = useState<{ dept: string | null } | null>(null);
  const [deptOffer, setDeptOffer] = useState<string | null>(null);
  const [qnaList, setQnaList] = useState<DeptQna[] | null>(null);
  const [qnaLoadError, setQnaLoadError] = useState(false);
  // The Q&A plays a short exit before it unmounts, and the chat slides back
  // in only when it's returning from the Q&A (not when the panel opens).
  const [qnaLeaving, setQnaLeaving] = useState(false);
  const [chatReturning, setChatReturning] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  const [messages, setMessages] = useState<ChatMsg[]>(() => {
    if (initialMessages?.length) return initialMessages;
    return [
      {
        id: GREETING_ID,
        role: 'assistant',
        content: greetings.ko,
        ts: Date.now(),
      },
    ];
  });

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;

    // Phones skip the autofocus, so opening the chat doesn't throw the
    // keyboard up over the panel before the visitor has read anything.
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const t = touch
      ? undefined
      : setTimeout(() => inputRef.current?.focus(), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isTyping, open, qnaView]);

  useEffect(() => {
    setLocalSources(sources);
  }, [sources]);

  function closeQna() {
    if (qnaLeaving) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    setQnaLeaving(true);
    leaveTimer.current = setTimeout(
      () => {
        setQnaView(null);
        setQnaLeaving(false);
        setChatReturning(true);
      },
      reduced ? 0 : 170,
    );
  }

  function openQna(dept: string | null) {
    clearTimeout(leaveTimer.current);
    setQnaLeaving(false);
    setQnaView({ dept });
    if (qnaList !== null) return;
    fetch('/api/dept-qna')
      .then(res => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json() as Promise<{ qnaList: DeptQna[] }>;
      })
      .then(data => setQnaList(data.qnaList ?? []))
      .catch(() => {
        setQnaLoadError(true);
        setQnaList([]);
      });
  }

  async function sendQnaQuestion(deptKey: string, question: string) {
    await sendDeptQuestion(deptName(deptKey, 'ko'), question);
    const dept = deptName(deptKey, lang);
    pushMessage({
      role: 'assistant',
      content:
        lang === 'ko'
          ? `${dept}에 익명 질문을 전달했어요. 답변이 올라오면 부서 Q&A에서 볼 수 있어요.`
          : `Your anonymous question went to ${dept}. Answers show up in the department Q&A.`,
    });
    setDeptOffer(null);
    setFollowUps([]);
  }

  function pushMessage(msg: Omit<ChatMsg, 'id' | 'ts'>) {
    setMessages(prev => [...prev, { id: uid(), ts: Date.now(), ...msg }]);
  }

  async function placeholderReply(userText: string, chosenLang: Lang) {
    const effectiveLang: Lang =
      chosenLang ?? (hasHangul(userText) ? 'ko' : 'en');

    return {
      answer: effectiveLang === 'ko' ? `“${userText}”` : `“${userText}”`,
      sources: undefined,
      suggestions: undefined,
    };
  }

  async function defaultRequestReply(args: {
    message: string;
    lang: Lang;
    history: Pick<ChatMsg, 'role' | 'content'>[];
  }) {
    try {
      return await postJson<ReplyPayload>('/api/chat', args);
    } catch {
      return await placeholderReply(args.message, args.lang);
    }
  }

  async function onSend(text?: string) {
    const t = (text ?? input).trim();
    if (!t || isTyping) return;

    let detectedLang: Lang = lang;
    if (hasHangul(t)) detectedLang = 'ko';
    else if (hasLatinLetters(t)) detectedLang = 'en';

    if (detectedLang !== lang) onLangChange(detectedLang);

    const history = messages.slice(-8).map(({ id, role, content }) => ({
      role,
      content: id === GREETING_ID ? greetings[lang] : content,
    }));

    pushMessage({ role: 'user', content: t });
    setInput('');
    setLocalSources(undefined);
    setFollowUps([]);
    setDeptOffer(null);

    // "재무팀한테 물어보고 싶어" opens that department's Q&A instead of
    // asking the AI. A department mentioned in passing is offered below the
    // reply.
    const deptQuestion = detectDeptQuestion(t);
    if (deptQuestion?.kind === 'open') {
      const dept = deptQuestion.dept;
      const name = dept ? deptName(dept, detectedLang) : null;
      pushMessage({
        role: 'assistant',
        content:
          detectedLang === 'ko'
            ? `${name ? `${name}에` : '부서에'} 익명으로 질문할 수 있어요. 이미 답한 질문일 수도 있으니 먼저 찾아보세요.`
            : `You can ask ${name ?? 'a department'} anonymously. It may already be answered, so have a look first.`,
      });
      setDeptOffer(dept ?? 'any');
      openQna(dept);
      return;
    }

    setIsTyping(true);

    await new Promise(r => setTimeout(r, 200));

    const responder = onRequestReply ?? defaultRequestReply;

    try {
      const res = await responder({ message: t, lang: detectedLang, history });
      pushMessage({ role: 'assistant', content: res.answer });
      setLocalSources(res.sources);
      setFollowUps(res.suggestions?.slice(0, 3) ?? []);
      if (deptQuestion?.dept) setDeptOffer(deptQuestion.dept);
    } catch {
      pushMessage({
        role: 'assistant',
        content:
          detectedLang === 'ko'
            ? '죄송해요. 지금은 응답을 가져오지 못했어요. 잠시 후 다시 시도해 주세요.'
            : 'Sorry. I couldn’t fetch a reply right now. Please try again in a moment.',
      });
    } finally {
      setIsTyping(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // Korean IMEs fire Enter while a syllable is still being composed.
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) onSend();
  }

  const canSend = Boolean(input.trim()) && !isTyping;
  // Starter questions fill the empty panel until the first message is sent.
  const showStarters = messages.length === 1 && !isTyping;

  if (!open) return null;

  const offerLabel =
    deptOffer && deptOffer !== 'any'
      ? lang === 'ko'
        ? `${deptName(deptOffer, lang)}에 직접 질문하기`
        : `Ask ${deptName(deptOffer, lang)} directly`
      : lang === 'ko'
        ? '부서에 직접 질문하기'
        : 'Ask a department';

  return (
    <div
      role="dialog"
      aria-label="UTKCC Chatbot"
      className="utkcc-chat-panel fixed bottom-[92px] right-[18px] z-[9999] flex h-[600px] max-h-[calc(100vh-120px)] w-[380px] max-w-[calc(100vw-36px)] origin-bottom-right animate-[utkccChatIn_220ms_ease-out] flex-col overflow-hidden rounded-2xl bg-white text-slate-900 shadow-[0_24px_60px_-20px_rgba(5,60,140,0.38)] ring-1 ring-slate-200/80"
    >
      <style>{`
        @keyframes utkccChatIn {
          from { opacity: 0; transform: translateY(10px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes utkccViewBack {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes utkccChatDot {
          0%, 80%, 100% { opacity: 0.25; transform: translateY(0); }
          40% { opacity: 1; transform: translateY(-2px); }
        }
        /* Phones: an even sheet across the screen, just above the round
           button, sized to the visible viewport (dvh follows the browser bars). */
        @media (max-width: 640px) {
          .utkcc-chat-panel {
            left: 12px !important;
            right: 12px !important;
            width: auto !important;
            max-width: none !important;
            bottom: calc(92px + env(safe-area-inset-bottom)) !important;
            height: min(560px, calc(100vh - 176px - env(safe-area-inset-bottom))) !important;
            height: min(560px, calc(100dvh - 176px - env(safe-area-inset-bottom))) !important;
            max-height: none !important;
          }
        }
      `}</style>

      {/* Header: who you're talking to, and the language switch. The round
          button under the panel closes it (Esc works too). */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <KacyAvatar size="lg" />
          <div className="min-w-0">
            <p className="text-[15px] font-bold leading-tight text-slate-950">
              Kacy
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
              {lang === 'ko' ? 'UTKCC 도우미' : 'UTKCC assistant'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!qnaView && (
            <button
              type="button"
              onClick={() => openQna(null)}
              aria-label={
                lang === 'ko' ? '부서에 질문하기' : 'Ask a department'
              }
              title={lang === 'ko' ? '부서에 질문하기' : 'Ask a department'}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-kcc-theme focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)]"
            >
              <QnaIcon className="h-4 w-4" />
            </button>
          )}
          <div
            role="radiogroup"
            aria-label={lang === 'ko' ? '언어' : 'Language'}
            className="flex shrink-0 gap-0.5 rounded-full bg-slate-100 p-0.5"
          >
            {(['ko', 'en'] as const).map(code => {
              const selected = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={code === 'ko' ? '한국어' : 'English'}
                  onClick={() => onLangChange(code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)] ${
                    selected
                      ? 'bg-white text-kcc-theme shadow-[0_1px_3px_rgba(15,23,42,0.12)]'
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {code === 'ko' ? 'KO' : 'EN'}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {qnaView ? (
        <ChatDeptQna
          lang={lang}
          initialDept={qnaView.dept}
          qnaList={qnaList}
          loadError={qnaLoadError}
          leaving={qnaLeaving}
          onBack={closeQna}
          onSend={sendQnaQuestion}
        />
      ) : (
        <div
          className={`flex min-h-0 flex-1 flex-col ${
            chatReturning
              ? 'animate-[utkccViewBack_240ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none'
              : ''
          }`}
        >
          <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-5">
            <div className="flex flex-col gap-2.5">
              {messages.map(m =>
                m.role === 'user' ? (
                  <div
                    key={m.id}
                    className="max-w-[82%] self-end whitespace-pre-wrap break-words break-keep rounded-2xl rounded-br-md bg-kcc-theme px-3.5 py-2.5 text-[13px] leading-relaxed text-white"
                  >
                    {renderMessageContent(m.content)}
                  </div>
                ) : (
                  <div
                    key={m.id}
                    className="flex max-w-[88%] items-end gap-2 self-start"
                  >
                    <KacyAvatar />
                    <div className="min-w-0 whitespace-pre-wrap break-words break-keep rounded-2xl rounded-bl-md bg-slate-100/80 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-800">
                      {renderMessageContent(
                        m.id === GREETING_ID ? greetings[lang] : m.content,
                      )}
                    </div>
                  </div>
                ),
              )}

              {isTyping && (
                <div
                  className="flex items-end gap-2 self-start"
                  aria-label={lang === 'ko' ? '답변 작성 중' : 'Typing'}
                >
                  <KacyAvatar />
                  <div className="flex gap-1 rounded-2xl rounded-bl-md bg-slate-100/80 px-3.5 py-3.5">
                    {[0, 1, 2].map(i => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-slate-400"
                        style={{
                          animation: `utkccChatDot 1.2s ${i * 0.15}s infinite ease-in-out`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {!!localSources?.length && (
                <div className="ml-8 mt-1">
                  <p className="text-[11px] font-semibold text-slate-400">
                    {lang === 'ko' ? '관련 링크' : 'Related links'}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {localSources.map(s => (
                      <a
                        key={`${s.title}-${s.url}`}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#eef3fa] px-3 py-1.5 text-[11px] font-bold text-kcc-theme transition hover:bg-[#e2ebf7]"
                      >
                        {s.title}
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {(showStarters || (!isTyping && followUps.length > 0)) && (
                <div className="ml-8 mt-1">
                  {showStarters && (
                    <p className="text-[11px] font-semibold text-slate-400">
                      {lang === 'ko'
                        ? '이런 걸 물어볼 수 있어요'
                        : 'Try asking'}
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-col items-start gap-1.5">
                    {(showStarters ? starters[lang] : followUps).map(q => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => onSend(q)}
                        className="break-keep rounded-[18px] bg-white px-3.5 py-1.5 text-left text-xs font-semibold leading-snug text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:text-kcc-theme hover:ring-[rgba(5,60,140,0.35)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* The way into the department Q&A: under the starters, or under a
              reply that mentioned a department. */}
              {!isTyping && (showStarters || deptOffer) && (
                <div
                  className={
                    showStarters || followUps.length ? 'ml-8' : 'ml-8 mt-1'
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      openQna(
                        deptOffer && deptOffer !== 'any' ? deptOffer : null,
                      )
                    }
                    className="inline-flex items-center gap-1.5 break-keep rounded-[18px] bg-[#eef3fa] px-3.5 py-1.5 text-left text-xs font-bold leading-snug text-kcc-theme transition hover:bg-[#e2ebf7] focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.2)]"
                  >
                    <QnaIcon className="h-3.5 w-3.5 shrink-0" />
                    {offerLabel}
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Composer: one rounded field with the send arrow inside it. */}
          <div className="px-3 pb-3 pt-2">
            <form
              onSubmit={e => {
                e.preventDefault();
                onSend();
              }}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-4 pr-1.5 transition focus-within:border-[rgba(5,60,140,0.45)] focus-within:ring-4 focus-within:ring-[rgba(5,60,140,0.08)]"
            >
              {/* Phones get a 16px field (iOS Safari zooms the page into anything
              smaller), drawn at 13px so it matches the rest of the chat. */}
              <div className="min-w-0 flex-1 overflow-hidden">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  aria-label={lang === 'ko' ? '메시지' : 'Message'}
                  placeholder={
                    lang === 'ko' ? 'Kacy에게 물어보세요' : 'Ask Kacy anything'
                  }
                  className="w-[123.077%] origin-left scale-[0.8125] border-0 bg-transparent p-0 text-base text-slate-900 sm:w-full sm:scale-100 sm:text-[13px] placeholder:text-slate-400 focus:outline-none focus:ring-0"
                />
              </div>
              <button
                type="submit"
                disabled={!canSend}
                aria-label={lang === 'ko' ? '보내기' : 'Send'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-kcc-theme text-white transition hover:bg-kcc-theme-darker focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.25)] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-300"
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
                  <path d="M10 16V4M5 9l5-5 5 5" />
                </svg>
              </button>
            </form>
            <p className="mt-2 break-keep text-center text-[10px] text-slate-400">
              {lang === 'ko'
                ? '안내는 참고용이에요. 정확한 정보는 Contact에서 확인해주세요.'
                : 'Answers may be out of date. Check official posts or Contact.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// Speech bubble with a question mark, for the department Q&A.
function QnaIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 3.5h12A1.5 1.5 0 0 1 17.5 5v8a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3H4A1.5 1.5 0 0 1 2.5 13V5A1.5 1.5 0 0 1 4 3.5Z" />
      <path d="M8.3 7.4a1.8 1.8 0 1 1 2.4 1.7c-.45.17-.7.5-.7.95v.25M10 12.3v.05" />
    </svg>
  );
}

// Kacy's round mark: the club logo in a white circle (the logo has a white
// fill, so it can't be recoloured white on blue).
function KacyAvatar({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const box = size === 'lg' ? 'h-9 w-9' : 'h-6 w-6';
  const logo = size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <span
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-inset ring-slate-200 ${box}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={kacyLogo.src} alt="" className={logo} />
      {size === 'lg' && (
        <SantaHat className="left-[-9%] top-[-12%] w-[54%] rotate-[-28deg]" />
      )}
    </span>
  );
}
