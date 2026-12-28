import {
  isEarlyBirdActive,
  studyPackageSeason,
} from '@/data/study-package-data';

export function salesStatusText() {
  return isEarlyBirdActive()
    ? `${studyPackageSeason} 얼리버드 판매가 진행 중입니다.`
    : `${studyPackageSeason} 정가 판매가 진행 중입니다.`;
}
