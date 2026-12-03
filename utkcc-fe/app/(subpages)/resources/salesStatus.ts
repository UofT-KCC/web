import {
  isEarlyBirdActive,
  isSalesClosed,
  studyPackageSeason,
} from '@/data/study-package-data';

export function salesStatusText() {
  if (isSalesClosed()) return `${studyPackageSeason} 족보 판매가 마감되었습니다.`;
  return isEarlyBirdActive()
    ? `${studyPackageSeason} 얼리버드 판매가 진행 중입니다.`
    : `${studyPackageSeason} 정가 판매가 진행 중입니다.`;
}
