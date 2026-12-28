/**
 * @warning
 * 수정 O
 *
 * @description
 * Contact 페이지 "부서별 Q&A" 탭의 데이터.
 *
 * 흐름:
 * 1. 방문자가 익명으로 질문 → Google Form → 폼에 연결된 Google 시트에 쌓임
 * 2. 시트의 Apps Script가 질문을 그 부서 탭으로 옮기고 디렉에게 이메일로 알림
 *    (스크립트: scripts/dept-qna-notify.gs)
 * 3. 디렉이 자기 부서 탭의 "답변" 칸에 답을 적고 "공개"에 체크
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
  action:
    'https://docs.google.com/forms/d/e/1FAIpQLSckzK4UZpNOnQbnnH5WLNrqUHWPIDL8ZejuvXyYTl1O7XVpbA/formResponse',
  departmentEntry: 'entry.1766211296',
  questionEntry: 'entry.397138088',
};

/**
 * 디렉들이 공개한 답변을 읽어올 Google 시트 (CSV로 웹에 게시한 "공개" 탭).
 *
 * 설정 방법 (폼 응답 시트에서):
 * 1. scripts/dept-qna-notify.gs를 시트의 Apps Script에 붙여넣고 setup을 한 번
 *    실행합니다. 부서 탭, "알림 이메일" 탭, "공개" 탭이 만들어집니다.
 * 2. 파일 → 공유 → 웹에 게시 → "게시된 콘텐츠 및 설정"에서 "전체 문서"를 끄고
 *    "공개" 탭만 체크 → 게시 시작. 위쪽에서 "공개" 탭과 CSV를 고르면 나오는
 *    링크를 아래 csvUrl에 넣어주세요.
 *    ⚠️ "전체 문서"로 게시하면 답하지 않은 질문과 디렉 이메일까지 공개됩니다.
 *    "공개" 탭만 게시하므로 답하지 않은 질문은 밖으로 나가지 않습니다.
 *
 * csvUrl이 비어 있으면 아래 deptQnaList만 보여집니다.
 */
export const deptQnaSheet = {
  // gid는 "공개" 탭입니다. 링크를 바꿀 때 gid가 빠지면 폼 응답 탭을 읽게 됩니다.
  csvUrl:
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vSVD6wxVZTx50oy3t3p9vCw4JFtouOxTc3u5KxY5-7hdleT0h8pbjTkj4E61eeAePmSFR7ZZ85U-0eH/pub?gid=1044943734&single=true&output=csv',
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
