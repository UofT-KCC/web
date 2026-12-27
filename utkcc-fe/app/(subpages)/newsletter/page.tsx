import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import PageIntro from '@/components/pageIntro';
import PostCaption from './postCaption';

export const metadata: Metadata = {
  title: 'Newsletter',
  alternates: { canonical: '/newsletter' },
};

const instagramLink = 'https://www.instagram.com/utkccmedia/';

// Update this object each week when a new issue goes up.
const latestIssue = {
  emoji: '📚',
  title: 'UTKCC NEWSLETTER | FINAL SEASON',
  cover: '/assets/images/newsletter/final-season-cover.jpg',
  coverAlt: '우리 함께 살아남아요... 시험기간 아이템 추천',
  slideCount: 6,
  // One entry per paragraph; '\n' starts a new line inside it.
  caption: [
    '우리 함께 살아남아요... 🥹',
    '끝나지 않는 시험과 쌓여가는 공부량에 지쳐가는 요즘, 다들 잘 버티고 계신가요?',
    '이번 뉴스레터에서는 조금이라도 수월한 시험기간을 보내실 수 있도록 KCC 임원들의 시험기간 필수템을 모아봤습니다! 💙',
    '🗓️ 효율적인 공부를 위한 어플 추천\n🎒 KCC 임원들의 What’s in my bag?\n⚡ 지친 순간을 위한 에너지 드링크 리뷰\n💗 Video Manager Jenny Ju 소개',
    '얼마 남지 않은 이번 학기, 모두 조금만 더 힘내요! 공부도 중요하지만 충분한 수면과 건강 챙기는 것도 잊지 마세요.',
    '모든 UofT 학생들의 성공적인 파이널을 UTKCC가 응원합니다! 🍀',
  ],
  hashtags: ['#기말고사', '#종강', '#유학생', '#해외대학', '#토론토'],
};

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`${className} fill-none`}
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const actionIcons = [
  // heart
  <path
    key="heart"
    d="M12 20s-7.5-4.6-9.2-9.4C1.6 7.2 3.9 4 7.2 4c2 0 3.4 1.1 4.8 2.9C13.4 5.1 14.8 4 16.8 4c3.3 0 5.6 3.2 4.4 6.6C19.5 15.4 12 20 12 20Z"
    strokeLinejoin="round"
  />,
  // comment
  <path
    key="comment"
    d="M20.5 11.5a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1.4-4.6A8.5 8.5 0 1 1 20.5 11.5Z"
    strokeLinejoin="round"
  />,
  // share
  <g key="share">
    <path d="m21 3-7.7 18-3.6-7.1L3 10.8 21 3Z" strokeLinejoin="round" />
    <path d="M9.7 13.9 21 3" strokeLinecap="round" />
  </g>,
];

function PostHeader({ className }: { className: string }) {
  return (
    <Link
      href={instagramLink}
      target="_blank"
      rel="noopener noreferrer"
      className={`group items-center gap-3 border-black/[0.06] px-4 py-3 focus:outline-none focus-visible:bg-black/[0.03] ${className}`}
    >
      <Image
        src="/assets/images/newsletter/profile.png"
        alt=""
        width={32}
        height={32}
        className="h-8 w-8 shrink-0 rounded-full object-cover"
      />
      <span className="text-[13px] font-semibold text-slate-900 group-hover:text-slate-600">
        utkccmedia
      </span>
      <span className="ml-auto shrink-0 text-[13px] font-semibold text-[#0095f6]">
        팔로우
      </span>
    </Link>
  );
}

function PostActions({ className = '' }: { className?: string }) {
  return (
    <div className={`items-center gap-4 text-slate-900 ${className}`}>
      {actionIcons.map((icon, i) => (
        <svg
          key={i}
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-6 w-6 fill-none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          {icon}
        </svg>
      ))}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="ml-auto h-6 w-6 fill-none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M6.5 4.5h11v16L12 17l-5.5 3.5v-16Z" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export default function Newsletter() {
  return (
    <PageIntro
      pageName="newsletter"
      pageSlogan={
        <div className="break-keep text-3xl font-bold leading-[1.08] tracking-tight text-black md:text-5xl lg:text-intro">
          우리의 새 소식을
          <span className="block whitespace-nowrap text-kcc-theme">
            피드에서 만나요
          </span>
        </div>
      }
      pageExp={
        <div className="max-w-2xl space-y-4 text-sm leading-relaxed text-kcc-gray md:text-base md:leading-relaxed">
          <p>
            캐나다 증시부터 환율까지. 우리 생활과 맞닿은 이번 주 경제 소식을
            KCC만의 시선으로 쉽고 재미있게 정리해 드려요.
          </p>
          <p>
            뉴스레터는 인스타그램에{' '}
            <strong className="font-bold text-kcc-theme">
              매주 일요일 9시
            </strong>
            에 업로드됩니다. 가볍게 넘겨보고, 필요한 정보는 저장해두세요.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2 md:justify-start">
            <Link
              href={instagramLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-kcc-theme px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-kcc-theme/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-kcc-theme-darker hover:shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-kcc-theme/25 active:translate-y-0 lg:px-6 lg:text-sm"
            >
              <InstagramIcon />
              인스타그램 팔로우
            </Link>
          </div>
        </div>
      }
    >
      <section className="w-full max-w-[780px]">
        <article className="grid overflow-hidden rounded-xl border border-black/[0.06] bg-white/60 backdrop-blur-sm sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <PostHeader className="flex border-b sm:hidden" />

          {/* cover */}
          <Link
            href={instagramLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-[4/5] overflow-hidden focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#8acaf2]"
            aria-label={`${latestIssue.coverAlt} — 인스타그램에서 보기`}
          >
            <Image
              src={latestIssue.cover}
              alt={`UTKCC 뉴스레터 표지: ${latestIssue.coverAlt}`}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-[1.02]"
              priority
            />
            {/* carousel dots */}
            <span
              className="absolute inset-x-0 bottom-3 flex justify-center gap-1"
              aria-hidden="true"
            >
              {Array.from({ length: latestIssue.slideCount }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-1.5 rounded-full ${i === 0 ? 'bg-white' : 'bg-white/45'}`}
                />
              ))}
            </span>
          </Link>

          {/* post side: next to the cover it is exactly as tall as the cover,
              and a long caption scrolls inside it */}
          <div className="relative min-w-0 text-left">
            <div className="flex flex-col sm:absolute sm:inset-0">
              <PostHeader className="hidden border-b sm:flex" />

              {/* phones: icons sit right under the photo, like the Instagram app */}
              <PostActions className="flex px-4 pt-3 sm:hidden" />

              <div className="flex-1 px-4 pb-1 pt-2.5 sm:min-h-0 sm:overflow-y-auto sm:pb-8 sm:pt-4 sm:[mask-image:linear-gradient(to_bottom,black_calc(100%-32px),transparent)]">
                <PostCaption
                  emoji={latestIssue.emoji}
                  title={latestIssue.title}
                  lines={latestIssue.caption}
                  hashtags={latestIssue.hashtags}
                />
              </div>

              <div className="px-4 pb-4 pt-2 sm:border-t sm:border-black/[0.06] sm:pt-3">
                <PostActions className="hidden sm:flex" />
                <Link
                  href={instagramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[12px] font-semibold text-slate-500 hover:text-slate-800 sm:mt-3"
                >
                  인스타그램에서 전체 보기
                </Link>
              </div>
            </div>
          </div>
        </article>
      </section>
    </PageIntro>
  );
}
