import { getURL } from '@/lib/utils';

export const METADATA_SAVES = {
  locationOrigin: getURL('/'),
  siteName: 'UTKCC',
  siteFullName: 'University of Toronto Korean Commerce Community',
  siteDescription:
    'UTKCC(University of Toronto Korean Commerce Community)는 토론토 대학교 한인 학생들이 만든 경영 동아리입니다. 이벤트, 제휴 혜택, 자료와 뉴스레터를 만나보세요.',
  siteAuthors: [
    { name: 'Jaehyuk Ryu', url: 'https://www.linkedin.com/in/jaehyuk-ryu/' },
    { name: 'Hyunjun You', url: 'https://www.linkedin.com/in/hyunjunyou/' },
    { name: 'JinGeon Kim', url: 'https://www.linkedin.com/in/justingeonkim/' },
  ],
  colorHexCode: '#053C8C',
};
