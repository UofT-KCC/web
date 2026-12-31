/**
 * @warning
 * 수정 O
 *
 * @description
 * 스폰서 및 제휴업체 정보.
 * 최대한 정확한 정보를 입력해주세요.
 */
export const sponsorCategories = {
  dining: '식사',
  cafe: '카페 & 디저트',
  bar: '바 & 포차',
} as const;

export type SponsorCategory = keyof typeof sponsorCategories;

/**
 * 티켓 뒷면 "이용 조건" 창에 보이는 한 줄.
 * items는 칩으로 (지점, 제외 메뉴처럼 짧은 목록), text는 문장으로 보여요.
 * 꼭 지켜야 하는 문장은 important에 적으면 text 앞에 네이비색으로 보여요.
 * 제외 항목처럼 '안 되는 것' 목록은 excluded: true로 회색 칩이 돼요.
 */
export type SponsorTerm = {
  label: string;
  items?: string[];
  important?: string;
  text?: string;
  /** 같은 내용의 영어 문구. 한국어 아래에 작게 표시돼요. */
  english?: string;
  excluded?: boolean;
};

export const sponsorData: {
  name: string;
  exp: string;
  category: SponsorCategory;
  imageSrc: string;
  websiteUrl: string;
  locationUrl: string;
  /** 티켓 뒷면에 크게 표시되는 혜택 (예: '10%'). 비워두면 '혜택 정보 준비 중'으로 표시됩니다. */
  discount?: string;
  /**
   * 전체 금액이 아니라 일부에만 할인될 때, 'OFF' 뒤에 붙는 말
   * (예: 'Eligible Dishes' → '20% OFF Eligible Dishes').
   */
  discountScope?: string;
  /** 혜택 조건 (예: '현금 또는 카드 결제 시') */
  benefitNote?: string;
  /**
   * 혜택 조건 아래에 작고 연하게 붙는 설명. 조건이 길 때만 나눠서 적어주세요.
   * 지도 팝업은 좁아서 이 줄만 보여요.
   */
  benefitDetail?: string;
  /** 매장 주소 (지도 팝업과 티켓 뒷면에 표시) */
  address?: string;
  /**
   * 지도 핀 위치 (위도, 경도). 둘 다 있어야 스폰서 페이지 지도에 표시됩니다.
   * 구글 지도에서 매장 핀을 우클릭하면 맨 위에 '43.66…, -79.38…' 형태로 나오고,
   * 클릭하면 복사됩니다. 앞의 숫자가 lat, 뒤의 숫자가 lng 입니다.
   */
  lat?: number;
  lng?: number;
  /**
   * 조건이 많은 혜택만 적어주세요. 있으면 티켓 뒷면에 "이용 조건" 버튼이 생겨요.
   * 내부용 정보(계약 기간, 촬영 일정, 담당자 등)는 넣지 마세요.
   */
  terms?: SponsorTerm[];
}[] = [
  // 20th sponsors
  {
    name: 'Kanari',
    exp: 'Contemporary Asian Bar',
    category: 'bar',
    imageSrc: '/assets/images/sponsors/kanari.jpg',
    websiteUrl: 'https://www.instagram.com/kanari.toronto/',
    locationUrl: 'https://maps.app.goo.gl/JW9fVsgP96V41shR8',
    discount: '10%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '491 Church St.',
    lat: 43.665199,
    lng: -79.3804985,
  },
  {
    name: '우주분식',
    exp: 'Woojoo Bunsik - Korean Street Food',
    category: 'dining',
    imageSrc: '/assets/images/sponsors/woojoobunsik.jpg',
    websiteUrl: 'https://www.instagram.com/woojoobunsik/',
    locationUrl: 'https://maps.app.goo.gl/zfC32PSYcHYJEr299',
    discount: '10%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '417 Bloor St W.',
    lat: 43.6662982,
    lng: -79.404689,
  },
  {
    name: '18feet',
    exp: 'Espresso Bar & The Cheong',
    category: 'cafe',
    imageSrc: '/assets/images/sponsors/18feet.jpg',
    websiteUrl: 'https://www.instagram.com/18feet.ca/',
    locationUrl: 'https://maps.app.goo.gl/qqNAaoreAKZv3BKb6',
    discount: '10%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '86 Gerrard St E. #100',
    lat: 43.6602079,
    lng: -79.3778383,
  },
  {
    name: '이화',
    exp: 'Ehwa - Korean Restaurant',
    category: 'dining',
    imageSrc: '/assets/images/sponsors/ehwa.jpg',
    websiteUrl: 'https://www.instagram.com/ehwa_restaurant/',
    locationUrl: 'https://maps.app.goo.gl/PwZyqXrDMqFrjX4x7',
    discount: '10%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '16 Isabella St.',
    lat: 43.6678283,
    lng: -79.3849497,
  },
  {
    name: 'Offset',
    exp: 'Bar & Café',
    category: 'bar',
    imageSrc: '/assets/images/sponsors/offset.jpg',
    websiteUrl: 'https://www.instagram.com/offset_bar530/',
    locationUrl: 'https://maps.app.goo.gl/rFRudEsW6uZwNR9o6',
    discount: '10%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '530 Yonge St.',
    lat: 43.664039,
    lng: -79.384534,
  },
  {
    name: 'Zagmachi',
    exp: 'Café',
    category: 'cafe',
    imageSrc: '/assets/images/sponsors/zagmachi.jpg',
    websiteUrl: 'https://www.instagram.com/cafe_zagmachi/',
    locationUrl: 'https://maps.app.goo.gl/GbsikXbzktiC2ro59',
    discount: '10%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '3 Isabella St.',
    lat: 43.6675287,
    lng: -79.3852614,
  },
  {
    name: 'Pocha 1989',
    exp: 'Korean Pocha',
    category: 'bar',
    imageSrc: '/assets/images/sponsors/pocha1989.jpg',
    websiteUrl: 'https://www.instagram.com/pocha1989_toronto/',
    locationUrl: 'https://maps.app.goo.gl/Svs3WfQBFGnceCQX7',
    discount: '10%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '542 Church St.',
    lat: 43.6652233,
    lng: -79.3809935,
  },
  {
    name: '종로',
    exp: 'Jongro - Korean BBQ & Buffet',
    category: 'dining',
    imageSrc: '/assets/images/sponsors/jongro.jpg',
    websiteUrl: 'https://www.instagram.com/jong.ro/',
    locationUrl: 'https://maps.app.goo.gl/d6dpqShSNgevwhDo7',
    discount: '10%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '754 Yonge St.',
    lat: 43.6693207,
    lng: -79.3865757,
  },
  {
    name: '한국관',
    exp: 'Traditional Korean Cuisine - BBQ & Stews',
    category: 'dining',
    imageSrc: '/assets/images/sponsors/korean-village.jpg',
    websiteUrl: 'https://www.instagram.com/koreanvillageto/',
    locationUrl: 'https://maps.app.goo.gl/1C99MTUt2UkaRwh46',
    discount: '10%',
    benefitNote: '현금 결제 시',
    address: '628 Bloor St W.',
    lat: 43.6645466,
    lng: -79.4143991,
  },
  {
    name: '우석포차',
    exp: 'Korean Street Bar - Late-Night Bites',
    category: 'bar',
    imageSrc: '/assets/images/sponsors/wooseok.jpg',
    websiteUrl: 'https://www.instagram.com/woosuk_pocha_downtown/',
    locationUrl: 'https://maps.app.goo.gl/NGgRJeiHB3ZfTRuR8',
    discount: '15%',
    benefitNote: '현금 또는 카드 결제 시',
    address: '25 Wellesley St E.',
    lat: 43.6650263,
    lng: -79.3832655,
  },
  // 21st sponsors
  {
    name: 'Haidilao',
    exp: 'Haidilao Hot Pot - 4 GTA Locations',
    category: 'dining',
    imageSrc: '/assets/images/sponsors/haidilao.jpg',
    websiteUrl: 'https://www.instagram.com/haidilaohotpottorontodt/',
    locationUrl:
      'https://www.google.com/maps/search/?api=1&query=Haidilao+Hot+Pot+Toronto+Downtown+237+Yonge+St',
    discount: '20%',
    discountScope: 'Eligible Dishes',
    benefitNote: 'UTKCC × Haidilao',
    benefitDetail: '유효한 멤버십 카드·신분증 제시',
    address: '237 Yonge St.',
    lat: 43.6545889,
    lng: -79.3799613,
    terms: [
      {
        label: '지점',
        items: ['Downtown Toronto', 'Markham', 'Scarborough', 'Mississauga'],
        text: '매일 이용할 수 있어요 (주말·공휴일 포함).',
      },
      {
        label: '할인에서 제외되는 메뉴',
        excluded: true,
        items: [
          '탕 베이스',
          '소스바',
          '음료·주류',
          '애피타이저',
          '주식류',
          '프로모션·특가 메뉴',
          '할인가(취소선) 메뉴',
          '제철 해산물',
        ],
      },
      {
        label: '중복 할인',
        text: '다른 할인·프로모션·바우처와 함께 쓸 수 없어요. 현금·메뉴·생일 바우처도 포함돼요.',
      },
      {
        label: '이용 방법',
        // Haidilao's own wording, in both languages. Don't reword it.
        important:
          '결제 전, 유효한 UTKCC × 하이디라오 디지털 멤버십 카드와 카드에 적힌 이름과 동일한 신분증을 함께 제시해 주세요.',
        english:
          'Members must present a valid UTKCC × Haidilao digital membership card and a valid ID bearing the same name before payment.',
      },
    ],
  },
];
