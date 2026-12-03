import { NextResponse } from 'next/server';
import { getDeptQnaList } from '@/lib/deptQnaSheet';

// Answered department questions for the chatbot, from the same sources as the
// Contact page's Q&A tab. Re-read at most every five minutes.
export const revalidate = 300;

export async function GET() {
  const qnaList = await getDeptQnaList();
  return NextResponse.json({ qnaList });
}
