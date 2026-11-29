/**
 * @warning
 * 수정 O
 *
 * @description
 * Contact 페이지 "부서별 Q&A" 탭의 데이터.
 *
 * 1. 익명 질문은 Google Form으로 들어갑니다 (아래 deptQuestionForm).
 *    폼 응답 시트에서 새 질문을 확인하세요.
 * 2. 답한 질문은 deptQnaList에 추가하면 해당 부서 FAQ에 공개되고,
 *    UTKCC 챗봇도 같은 내용을 참고해 답합니다.
 *    질문자가 적은 개인정보(이름, 연락처 등)는 지우고 올려주세요.
 */

/**
 * 익명 질문을 받을 Google Form.
 *
 * 설정 방법:
 * 1. Google Form을 만들고 "단답형: 부서", "장문형: 질문" 두 항목을 추가합니다.
 *    (이메일 수집은 꺼주세요. 익명이어야 합니다.)
 * 2. 폼 오른쪽 위 ⋮ → "미리 채워진 링크 가져오기"에서 두 칸에 아무 값이나 넣고
 *    링크를 복사하면 `entry.123456789=...` 형태의 ID가 보입니다.
 * 3. 폼 주소의 `/viewform`을 `/formResponse`로 바꾼 주소를 action에,
 *    두 entry ID를 각각 departmentEntry, questionEntry에 넣어주세요.
 *
 * action이 비어 있으면 질문 폼은 "준비 중"으로 표시됩니다.
 */
export const deptQuestionForm = {
  action: '', // 예: 'https://docs.google.com/forms/d/e/XXXX/formResponse'
  departmentEntry: '', // 예: 'entry.123456789'
  questionEntry: '', // 예: 'entry.987654321'
};

/** Q&A 탭에서 고를 수 있는 부서. key는 executives-data의 deptList와 같습니다. */
export const qnaDepts: { key: string; label: string }[] = [
  { key: 'general', label: '공통 · 지원' },
  { key: 'academics', label: 'Academics' },
  { key: 'corporate relations', label: 'CR' },
  { key: 'finance', label: 'Finance' },
  { key: 'information technology', label: 'IT' },
  { key: 'marketing - poster', label: 'Poster' },
  { key: 'marketing - video', label: 'Video' },
  { key: 'media', label: 'Media' },
  { key: 'social', label: 'Socials' },
];

export type DeptQna = {
  /** qnaDepts의 key */
  dept: string;
  question: string;
  answer: string;
};

/**
 * 답변된 질문 목록. 위에서부터 순서대로 보입니다.
 *
 * 예시:
 * {
 *   dept: 'information technology',
 *   question: '코딩을 잘 못해도 IT 인턴에 지원할 수 있나요?',
 *   answer: '...',
 * },
 */
export const deptQnaList: DeptQna[] = [];
