import { deptQuestionForm, qnaDepts, type DeptQna } from '@/data/dept-qna-data';

// Shared by the Contact page's Q&A tab and the chatbot: sending an anonymous
// question, searching the answered ones, and spotting a department in a chat
// message. Safe to use in client components.

export const deptFormReady = Boolean(
  deptQuestionForm.action &&
  deptQuestionForm.departmentEntry &&
  deptQuestionForm.questionEntry,
);

export const DEPT_QUESTION_MAX = 500;

/**
 * Sends one question to the Google Form. Google Forms doesn't allow reading
 * the response cross-origin, so a request that goes out without a network
 * error counts as sent.
 */
export async function sendDeptQuestion(deptLabel: string, question: string) {
  await fetch(deptQuestionForm.action, {
    method: 'POST',
    mode: 'no-cors',
    body: new URLSearchParams({
      [deptQuestionForm.departmentEntry]: deptLabel,
      [deptQuestionForm.questionEntry]: question,
    }),
  });
}

/** The department's name as the picker shows it, in either language. */
export function deptName(key: string, lang: 'ko' | 'en' = 'ko') {
  if (key === 'general') return lang === 'ko' ? '공통 · 지원' : 'General';
  return qnaDepts.find(d => d.key === key)?.label ?? key;
}

// ---------------------------------------------------------------- search

// Words that show up in almost every question, so they don't count as a match.
const stopWords = new Set([
  '부서',
  '팀',
  '질문',
  '궁금',
  '궁금해요',
  '궁금합니다',
  '있나요',
  '있어요',
  '어떻게',
  '언제',
  '어디',
  '무엇',
  '뭐예요',
  '하나요',
  '되나요',
  '해요',
  '하면',
  '그리고',
  '혹시',
  '저는',
  '제가',
  'the',
  'and',
  'for',
  'are',
  'how',
  'what',
  'when',
  'where',
  'can',
  'does',
  'you',
  'your',
  'with',
  'there',
  'about',
]);

// Common Korean endings, trimmed so "가입은" and "가입" match.
const particles =
  /(으로|에서|에게|한테|까지|부터|이랑|하고|이에요|예요|인가요|입니다|은|는|이|가|을|를|에|의|도|로|랑|와|과|요)$/;
const hangul = /[가-힣]/;

/** The words of a search worth matching on. */
export function searchTerms(text: string) {
  const words = text
    .toLowerCase()
    .split(/[^0-9a-z가-힣]+/)
    .map(word => {
      if (!hangul.test(word)) return word;
      const trimmed = word.replace(particles, '');
      return trimmed.length >= 2 ? trimmed : word;
    })
    .filter(word => word.length >= 2 && !stopWords.has(word));
  return Array.from(new Set(words));
}

/**
 * Answered questions that match the search, best first. A word in the
 * question counts more than one in the answer. An empty search returns the
 * whole list in its own order.
 */
export function searchQna(list: DeptQna[], query: string) {
  const terms = searchTerms(query);
  if (!terms.length) return { terms, results: list };

  const scored = list
    .map((qna, index) => {
      const question = qna.question.toLowerCase();
      const answer = qna.answer.toLowerCase();
      let score = 0;
      terms.forEach(term => {
        if (question.includes(term)) score += 3;
        else if (answer.includes(term)) score += 1;
        // A longer Korean word also matches its stem ("가입비" → "가입").
        else if (hangul.test(term) && term.length >= 3) {
          const stem = term.slice(0, -1);
          if (question.includes(stem)) score += 1.5;
          else if (answer.includes(stem)) score += 0.5;
        }
      });
      return { qna, index, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);

  return { terms, results: scored.map(({ qna }) => qna) };
}

// ------------------------------------------------------ chat detection

const deptPatterns: { key: string; patterns: RegExp[] }[] = [
  { key: 'academics', patterns: [/academics?/i, /학술|아카데믹/] },
  {
    key: 'corporate relations',
    patterns: [/\bCR\b/, /corporate\s*relations?/i, /대외/],
  },
  { key: 'finance', patterns: [/finance/i, /재무|회계|파이낸스/] },
  {
    key: 'information technology',
    patterns: [
      /\bIT\b/,
      /information\s*technology/i,
      /\bit\s*(부서|팀|team|dept|department)/i,
      /아이티/,
    ],
  },
  { key: 'marketing - poster', patterns: [/poster/i, /포스터/] },
  { key: 'marketing - video', patterns: [/video/i, /영상|비디오/] },
  { key: 'media', patterns: [/media/i, /미디어/] },
  {
    key: 'social',
    patterns: [/socials?\s*(부서|팀|team|dept|department)/i, /소셜/],
  },
];

const askWords = /질문|물어|여쭤|문의|\bask\b|question/i;
const deptWords = /부서|디렉|임원|department|director|\bexecs?\b|team/i;

/**
 * Reads a chat message for a department question.
 * - `open`: the visitor wants to ask a department ("재무팀한테 물어보고 싶어"),
 *   so the chat opens the Q&A straight away. `dept` is null when no
 *   department was named ("부서에 질문하고 싶어요").
 * - `offer`: a department came up in an ordinary question, so Kacy answers
 *   and also offers that department's Q&A.
 */
export function detectDeptQuestion(
  message: string,
): { kind: 'open' | 'offer'; dept: string | null } | null {
  const dept =
    deptPatterns.find(({ patterns }) => patterns.some(p => p.test(message)))
      ?.key ?? null;
  const asking = askWords.test(message);

  if (dept && asking) return { kind: 'open', dept };
  if (!dept && asking && deptWords.test(message)) {
    return { kind: 'open', dept: null };
  }
  if (dept) return { kind: 'offer', dept };
  return null;
}
