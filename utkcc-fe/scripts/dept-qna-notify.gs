/**
 * UTKCC 부서별 Q&A: 새 질문이 들어오면 그 부서 디렉에게 이메일로 알려줍니다.
 *
 * 이 파일은 레포에 보관용으로만 있고, 실제로는 Google 시트에 붙여서 씁니다.
 *
 * 설정 방법:
 * 1. 폼 응답 시트를 열고 확장 프로그램 → Apps Script.
 * 2. 이 파일 내용을 전부 붙여넣고, 아래 DIRECTOR_EMAILS에 디렉 이메일을 채웁니다.
 *    ⚠️ 이메일은 Apps Script 편집기에서만 채우고, 이 레포 파일에는 적지 마세요.
 *       (레포가 공개라서 이메일이 그대로 노출됩니다.)
 * 3. 왼쪽 시계 아이콘(트리거) → 트리거 추가:
 *    실행할 함수 notifyDirector / 이벤트 소스 "스프레드시트에서" /
 *    이벤트 유형 "양식 제출 시" → 저장 후 권한 허용.
 * 4. 사이트에서 테스트 질문을 하나 보내서 메일이 오는지 확인하세요.
 */

// 폼에 보이는 부서 이름 → 받을 사람 이메일 (여러 명이면 쉼표로 구분).
// 부서 이름은 data/dept-qna-data.ts의 qnaDepts label과 같아야 합니다.
const DIRECTOR_EMAILS = {
  '공통 · 지원': '',
  Academics: '',
  CR: '',
  Finance: '',
  IT: '',
  Poster: '',
  Video: '',
  Media: '',
  Socials: '',
};

// 위에서 못 찾았거나 비어 있으면 여기로 보냅니다 (예: 회장단 메일).
const FALLBACK_EMAIL = '';

// 폼 질문 제목. 폼에서 제목을 바꿨다면 여기도 맞춰주세요.
const DEPT_FIELD = '부서';
const QUESTION_FIELD = '질문';

function notifyDirector(e) {
  const dept = ((e.namedValues[DEPT_FIELD] || [])[0] || '').trim();
  const question = ((e.namedValues[QUESTION_FIELD] || [])[0] || '').trim();
  const to = DIRECTOR_EMAILS[dept] || FALLBACK_EMAIL;
  if (!to || !question) return;

  const sheet = e.range.getSheet();
  const row = e.range.getRow();
  const link =
    sheet.getParent().getUrl() + '#gid=' + sheet.getSheetId() + '&range=A' + row;

  MailApp.sendEmail({
    to: to,
    subject: '[UTKCC Q&A] ' + (dept || '부서 미지정') + '에 새 질문이 왔어요',
    body: [
      '부서: ' + (dept || '미지정'),
      '',
      question,
      '',
      '답변 방법: 시트의 ' + row + '번째 줄 "답변" 칸에 답을 적고 "공개"에 체크하면',
      '5분 안에 웹사이트 Contact → 부서별 Q&A에 올라가요.',
      '질문에 개인정보가 있으면 공개 전에 지워주세요.',
      '',
      link,
    ].join('\n'),
  });
}
