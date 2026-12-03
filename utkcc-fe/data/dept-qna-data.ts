/**
 * @warning
 * 수정 O
 *
 * @description
 * Contact 페이지 "부서별 Q&A" 탭의 데이터.
 *
 * 흐름:
 * 1. 방문자가 익명으로 질문 → Google Form → 폼에 연결된 Google 시트에 쌓임
 * 2. 시트의 Apps Script가 그 부서 디렉에게 이메일로 알림
 *    (스크립트: scripts/dept-qna-notify.gs)
 * 3. 디렉이 시트의 "답변" 칸에 답을 적고 "공개"에 체크
 * 4. 사이트가 "공개" 탭을 읽어서 5분 안에 해당 부서 FAQ에 자동으로 보여줌
 *    (코드 수정이나 배포 필요 없음)
 *
 * 질문자가 적은 개인정보(이름, 연락처 등)는 답변을 공개하기 전에 지워주세요.
 * 아래 deptQnaList에 직접 적은 질문도 함께 보여집니다 (UTKCC 챗봇은 현재
 * deptQnaList만 참고합니다).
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

/**
 * 디렉들이 공개한 답변을 읽어올 Google 시트 (CSV로 웹에 게시한 "공개" 탭).
 *
 * 설정 방법 (폼 응답 시트에서):
 * 1. 응답 탭 오른쪽 빈 칸에 열 두 개를 추가합니다:
 *    D열 "답변", E열 "공개" (E열은 삽입 → 체크박스).
 *    (A 타임스탬프, B 부서, C 질문이 폼에서 자동으로 채워집니다.)
 * 2. 새 탭 "공개"를 만들고 A1에 아래 수식을 넣습니다.
 *    (응답 탭 이름이 다르면 '설문지 응답 시트1' 부분을 바꿔주세요.)
 *    =QUERY('설문지 응답 시트1'!B:E, "select B, C, D where E = true", 1)
 * 3. 파일 → 공유 → 웹에 게시 → "공개" 탭만 고르고 형식은 CSV → 게시.
 *    나온 링크를 아래 csvUrl에 넣어주세요.
 *    "공개" 탭만 게시하므로 답하지 않은 질문은 밖으로 나가지 않습니다.
 *
 * csvUrl이 비어 있으면 아래 deptQnaList만 보여집니다.
 */
export const deptQnaSheet = {
  csvUrl: '', // 예: 'https://docs.google.com/spreadsheets/d/e/XXXX/pub?gid=123&single=true&output=csv'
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
