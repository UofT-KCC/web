/**
 * UTKCC 부서별 Q&A: 새 질문을 부서 탭으로 옮기고, 그 부서 디렉에게 메일로 알립니다.
 *
 * 이 파일은 레포에 보관용으로만 있고, 실제로는 Google 시트에 붙여서 씁니다.
 *
 * 설정 방법:
 * 1. 폼 응답 시트를 열고 확장 프로그램 → Apps Script.
 * 2. 이 파일 내용을 전부 붙여넣고 저장합니다.
 * 3. 위쪽에서 함수 setup을 고르고 실행 → 권한 허용. (한 번만 하면 됩니다.)
 *    부서 탭 9개, "알림 이메일" 탭, "공개" 탭이 만들어지고 자동 실행이 켜집니다.
 * 4. 시트의 "알림 이메일" 탭에 부서별 디렉 이메일을 적습니다.
 *    ⚠️ 이메일은 시트에만 적고, 이 레포 파일에는 적지 마세요. (레포가 공개예요.)
 *
 * 디렉은 자기 부서 탭에서 "답변"을 적고 "공개"에 체크하면 됩니다.
 *
 * @OnlyCurrentDoc
 */

// data/dept-qna-data.ts의 qnaDepts label과 같아야 합니다.
const DEPTS = [
  '공통 · 지원',
  'Academics',
  'CR',
  'Finance',
  'IT',
  'Poster',
  'Video',
  'Media',
  'Socials',
];

const FORM_TAB = 'Form Responses 1';
const PUBLIC_TAB = '공개';
const EMAIL_TAB = '알림 이메일';
// 폼 응답 탭의 D열. 부서 탭으로 옮긴 질문에 표시를 남깁니다.
const SORTED_HEADER = '분류됨';

/** 탭과 자동 실행을 준비합니다. 여러 번 실행해도 괜찮습니다. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  ss.getSheetByName(FORM_TAB).getRange('D1').setValue(SORTED_HEADER);

  DEPTS.forEach(dept => {
    if (ss.getSheetByName(dept)) return;
    const tab = ss.insertSheet(dept, ss.getNumSheets());
    tab.getRange('A1:D1').setValues([['받은 시간', '질문', '답변', '공개']]);
    styleHeader(tab.getRange('A1:D1'));
    tab.setFrozenRows(1);
    tab.setColumnWidth(1, 130).setColumnWidths(2, 2, 360).setColumnWidth(4, 60);
    tab.getRange('A:D').setVerticalAlignment('top');
    tab.getRange('B:C').setWrap(true);
    tab.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');
  });

  if (!ss.getSheetByName(EMAIL_TAB)) {
    const tab = ss.insertSheet(EMAIL_TAB, ss.getNumSheets());
    tab
      .getRange('A1:B1')
      .setValues([
        ['부서', '이메일 (여러 명이면 쉼표로 구분, 비워두면 메일이 안 가요)'],
      ]);
    styleHeader(tab.getRange('A1:B1'));
    tab.getRange(2, 1, DEPTS.length, 1).setValues(DEPTS.map(dept => [dept]));
    tab.setFrozenRows(1);
    tab.setColumnWidth(1, 130).setColumnWidth(2, 440);
  }

  // 웹사이트가 읽는 탭: 답변이 있고 "공개"에 체크한 질문만 모읍니다.
  const publicTab =
    ss.getSheetByName(PUBLIC_TAB) || ss.insertSheet(PUBLIC_TAB, 1);
  const parts = DEPTS.map(
    dept =>
      `IFERROR(FILTER(HSTACK(ARRAYFORMULA(IF('${dept}'!B:B<>"","${dept}","")),` +
      `'${dept}'!B:C),'${dept}'!D:D=TRUE,'${dept}'!C:C<>""),{"","",""})`,
  );
  publicTab
    .getRange('A1')
    .setFormula(
      `=LET(rows,VSTACK({"부서","질문","답변"},${parts.join(',')}),` +
        `FILTER(rows,CHOOSECOLS(rows,2)<>""))`,
    );

  const running = ScriptApp.getProjectTriggers().some(
    trigger => trigger.getHandlerFunction() === 'onNewQuestion',
  );
  if (!running) {
    ScriptApp.newTrigger('onNewQuestion')
      .forSpreadsheet(ss)
      .onFormSubmit()
      .create();
  }

  onNewQuestion();
}

/** 새 질문이 들어올 때마다 실행됩니다. 전에 놓친 질문이 있으면 같이 옮깁니다. */
function onNewQuestion() {
  const lock = LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActive();
    const form = ss.getSheetByName(FORM_TAB);
    const last = form.getLastRow();
    if (last < 2) return;

    form
      .getRange(2, 1, last - 1, 4)
      .getValues()
      .forEach(([time, dept, question, sorted], i) => {
        question = String(question).trim();
        if (sorted || !question) return;

        // 목록에 없는 부서로 온 질문은 "공통 · 지원"으로 보냅니다.
        const name = DEPTS.includes(String(dept).trim())
          ? String(dept).trim()
          : DEPTS[0];
        const tab = ss.getSheetByName(name);
        const row = tab.getLastRow() + 1;
        tab.getRange(row, 1).setValue(time);
        // 앞에 작은따옴표를 붙여야 "="로 시작하는 질문이 수식으로 실행되지
        // 않습니다. (따옴표는 시트에 보이지 않아요.)
        tab.getRange(row, 2).setValue("'" + question);
        tab.getRange(row, 4).insertCheckboxes();
        form.getRange(i + 2, 4).setValue('✓');
        SpreadsheetApp.flush();
        notifyDirector(ss, tab, name, question, row);
      });
  } finally {
    lock.releaseLock();
  }
}

function notifyDirector(ss, tab, dept, question, row) {
  const emails = ss.getSheetByName(EMAIL_TAB).getDataRange().getValues();
  const match = emails.slice(1).find(line => line[0] === dept);
  const to = match ? String(match[1]).trim() : '';
  if (!to) return;

  try {
    MailApp.sendEmail({
      to: to,
      subject: `[UTKCC Q&A] ${dept}에 새 질문이 왔어요`,
      body: [
        `부서: ${dept}`,
        '',
        question,
        '',
        `답변 방법: 시트의 "${dept}" 탭 ${row}번째 줄에 답변을 적고 "공개"에 체크하면`,
        '웹사이트에 올라가요. 질문에 개인정보가 있으면 공개 전에 지워주세요.',
        '',
        `${ss.getUrl()}#gid=${tab.getSheetId()}&range=C${row}`,
      ].join('\n'),
    });
  } catch (error) {
    // 메일이 실패해도 질문은 이미 탭에 들어가 있습니다.
    console.error('메일을 보내지 못했어요', error);
  }
}

function styleHeader(range) {
  range.setFontWeight('bold').setBackground('#053c8c').setFontColor('#ffffff');
}
