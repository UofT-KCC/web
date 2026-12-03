import { Metadata } from 'next';
import { getDeptQnaList } from '@/lib/deptQnaSheet';
import ContactSection from './contactSection';

export const metadata: Metadata = {
  title: 'Contact',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  // Answered Q&A comes partly from a Google Sheet, read on the server.
  const qnaList = await getDeptQnaList();
  return <ContactSection qnaList={qnaList} />;
}
