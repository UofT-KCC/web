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
  emoji: '🎄',
  title: '연말 소비 경제, 어떻게 달라지고 있을까요?',
  cover: '/assets/images/newsletter/holiday-spending-cover.jpg',
  coverAlt: '연말 소비 경제, 어떻게 달라지나',
  slideCount: 9,
  // One entry per paragraph; '\n' starts a new line inside it.
  caption: [
    '설렘과 선물로 가득한 연말, 캐나다의 소비 트렌드에도 변화가 나타나고 있습니다. 🎁',
    '캐나다의 연말 온라인 쇼핑 지출은 전년 대비 10.7% 증가했지만, 물가 상승에 대한 부담으로 소비자들은 더욱 신중한 소비를 이어가고 있습니다.',
    '한편, 줄어드는 연말 소비 예산에도 불구하고 SNS와 연말 쇼핑 분위기는 충동구매를 유발하며 가계 경제에 부담을 줄 수 있습니다.',
    '📌 이번 카드뉴스에서는',
    '1. 캐나다의 변화하는 크리스마스 소비 트렌드\n2. 크리스마스 충동구매와 가계 경제\n에 대해 알아보았습니다.',
    '소비 지출의 증가가 과연 경제 회복의 신호일까요? 그리고 비싼 선물이 정말 최고의 선물일까요?',
    '소중한 사람들과 함께하는 연말, 계획적이고 현명한 소비로 따뜻하게 마무리하시길 바랍니다. ☃️🤍',
  ],
  hashtags: ['#크리스마스', '#연말', '#충동구매', '#연휴', '#토론토'],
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
