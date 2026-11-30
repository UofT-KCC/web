import {
  deptQnaList,
  deptQnaSheet,
  qnaDepts,
  type DeptQna,
} from '@/data/dept-qna-data';

// How often the contact page re-reads the sheet, in seconds.
const REFRESH_SECONDS = 300;

/**
 * Answered questions for the contact page: the ones written in
 * data/dept-qna-data.ts, then the ones the directors published in the Google
 * Sheet. If the sheet can't be read, the page still shows the file's list.
 */
export async function getDeptQnaList(): Promise<DeptQna[]> {
  if (!deptQnaSheet.csvUrl) return deptQnaList;
  try {
    const res = await fetch(deptQnaSheet.csvUrl, {
      next: { revalidate: REFRESH_SECONDS },
    });
    if (!res.ok) throw new Error(`Sheet request failed: ${res.status}`);
    return [...deptQnaList, ...sheetRowsToQna(parseCsv(await res.text()))];
  } catch (error) {
    console.error('Could not read the dept Q&A sheet', error);
    return deptQnaList;
  }
}

// The published tab has three columns: 부서 | 질문 | 답변, with a header row.
// The form stores the department's label ("Academics", "공통 · 지원"), so match
// it back to its key. Rows without an answer, or with a formula error such as
// #N/A, are skipped.
function sheetRowsToQna(rows: string[][]): DeptQna[] {
  const byLabel = new Map(qnaDepts.map(d => [normalise(d.label), d.key]));
  const keys = new Set(qnaDepts.map(d => d.key));

  return rows.slice(1).flatMap(([dept = '', question = '', answer = '']) => {
    const key = byLabel.get(normalise(dept)) ?? normalise(dept);
    question = question.trim();
    answer = answer.trim();
    if (!keys.has(key) || !question || !answer || answer.startsWith('#')) {
      return [];
    }
    return [{ dept: key, question, answer }];
  });
}

function normalise(text: string) {
  return text.trim().toLowerCase();
}

// A small RFC 4180 reader: quoted fields may hold commas, quotes ("") and
// line breaks, which answers often do.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
