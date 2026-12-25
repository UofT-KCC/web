'use client';

import 'leaflet/dist/leaflet.css';
import type * as Leaflet from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import { sponsorCategories, sponsorData } from '@/data/sponsors-data';
import { categoryDots } from './sponsorCategoryStyles';

type Sponsor = (typeof sponsorData)[number];
type MappedSponsor = Sponsor & { lat: number; lng: number };

const hasCoords = (sponsor: Sponsor): sponsor is MappedSponsor =>
  typeof sponsor.lat === 'number' && typeof sponsor.lng === 'number';

// Mapbox tiles when NEXT_PUBLIC_MAPBOX_TOKEN is set (a public "pk." token;
// restrict it to the site's domains in the Mapbox account). Without it, the
// map falls back to standard OpenStreetMap tiles, which need no key.
// NEXT_PUBLIC_MAPBOX_STYLE picks another Mapbox style, e.g. mapbox/streets-v12.
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const MAPBOX_STYLE = process.env.NEXT_PUBLIC_MAPBOX_STYLE || 'mapbox/light-v11';

const tiles = MAPBOX_TOKEN
  ? {
      url: `https://api.mapbox.com/styles/v1/${MAPBOX_STYLE}/tiles/512/{z}/{x}/{y}@2x?access_token=${MAPBOX_TOKEN}`,
      options: {
        attribution:
          '<a href="https://www.mapbox.com/about/maps/">© Mapbox</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> <a href="https://apps.mapbox.com/feedback/">Improve this map</a>',
        tileSize: 512,
        zoomOffset: -1,
        maxZoom: 20,
      },
    }
  : {
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      options: {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      },
    };

// Pins shrink as the map zooms out so the Church & Wellesley cluster stays
// readable. Applied through --pin-scale on the map container.
const pinScale = (zoom: number) => (zoom >= 15 ? 1 : zoom === 14 ? 0.82 : 0.66);

// Logos go through the Next image optimizer at pin size, not full-size JPGs.
const thumb = (src: string) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=96&q=75`;

// Past this, the visitor isn't in Toronto, so the map stays on the sponsors.
const FAR_AWAY_METERS = 50_000;

type LocateStatus = 'off' | 'locating' | 'on';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function pinElement(sponsor: MappedSponsor) {
  const pin = el('div', 'sponsor-pin');
  const logo = el('img', 'sponsor-pin-logo');
  logo.src = thumb(sponsor.imageSrc);
  logo.alt = '';
  logo.draggable = false;
  pin.append(
    logo,
    el('span', `sponsor-pin-dot ${categoryDots[sponsor.category]}`),
  );
  return pin;
}

// Built with DOM nodes and textContent, so nothing in the data is parsed as
// HTML. Divs rather than <p>: Leaflet gives popup paragraphs 1.3em margins.
function popupElement(sponsor: MappedSponsor) {
  const root = el('div', 'w-[188px] font-mainfont text-slate-900 sm:w-[220px]');

  const category = el(
    'div',
    'flex items-center gap-1.5 text-[10px] font-bold text-slate-400 sm:text-[11px]',
  );
  category.append(
    el('span', `h-1.5 w-1.5 rounded-full ${categoryDots[sponsor.category]}`),
    sponsorCategories[sponsor.category],
  );

  const name = el(
    'div',
    'mt-0.5 text-[15px] font-bold leading-tight tracking-tight text-slate-950 sm:mt-1 sm:text-base',
    sponsor.name,
  );
  const exp = el(
    'div',
    'mt-0.5 truncate text-[11px] leading-snug text-slate-500 sm:whitespace-normal sm:text-xs',
    sponsor.exp,
  );
  root.append(category, name, exp);

  const deal = el(
    'div',
    'mt-2 flex items-center gap-2 rounded-lg bg-kcc-theme px-2.5 py-1.5 text-white sm:mt-3 sm:gap-2.5 sm:px-3 sm:py-2',
  );
  if (sponsor.discount) {
    const headline = el(
      'div',
      'shrink-0 text-[15px] font-bold leading-none tracking-tight sm:text-lg sm:leading-none',
      `${sponsor.discount} OFF`,
    );
    if (sponsor.discountScope) {
      headline.append(
        el(
          'div',
          'mt-1.5 text-[8px] font-medium uppercase leading-none tracking-[0.06em] text-white/80 sm:text-[9px] sm:leading-none',
          sponsor.discountScope,
        ),
      );
    }
    deal.append(headline);
    const condition = sponsor.benefitDetail ?? sponsor.benefitNote;
    if (condition) {
      deal.append(
        el(
          'span',
          'min-w-0 break-keep border-l border-white/20 pl-2 text-[10px] font-bold leading-snug text-white/80 sm:pl-2.5 sm:text-[11px]',
          condition,
        ),
      );
    }
  } else {
    deal.append(el('span', 'text-xs font-bold', '혜택 정보 준비 중'));
  }
  root.append(deal);

  if (sponsor.address) {
    root.append(
      el(
        'div',
        'mt-2 text-[11px] leading-snug text-slate-600 sm:mt-2.5 sm:text-xs',
        sponsor.address,
      ),
    );
  }

  // 길찾기 hands off to Google Maps, which starts turn-by-turn navigation from
  // the visitor's current location (the app on phones, the website on
  // desktop). Free, no API key. Coordinates keep the destination exact.
  const actions = el(
    'div',
    'mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2 sm:mt-3',
  );
  const directions = el(
    'a',
    'sponsor-pop-go inline-flex h-7 items-center gap-1.5 rounded-full bg-kcc-theme px-3 text-[11px] font-bold transition hover:bg-kcc-theme-darker sm:h-8 sm:px-3.5 sm:text-xs',
  );
  directions.href = `https://www.google.com/maps/dir/?api=1&destination=${sponsor.lat},${sponsor.lng}`;
  directions.target = '_blank';
  directions.rel = 'noopener noreferrer';
  directions.setAttribute('aria-label', `${sponsor.name} 길찾기 (Google 지도)`);
  directions.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M17.6 2.4a.8.8 0 0 0-.86-.17l-14 5.6a.8.8 0 0 0 .07 1.51l5.6 1.73 1.73 5.6a.8.8 0 0 0 1.51.07l5.6-14a.8.8 0 0 0-.17-.86Z"/></svg>';
  directions.append('길찾기');

  const link = el(
    'a',
    'sponsor-pop-link inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold hover:underline sm:text-xs',
  );
  // Folded-map icon in place of an arrow, so it reads as "open in Maps".
  link.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M7.5 3.5 2.5 5.5v11l5-2 5 2 5-2v-11l-5 2-5-2Z"/><path d="M7.5 3.5v11M12.5 5.5v11"/></svg>';
  link.append('지도에서 보기');
  link.setAttribute('aria-label', `${sponsor.name} Google 지도에서 보기`);
  link.href = sponsor.locationUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  actions.append(directions);
  actions.append(link);
  root.append(actions);

  return root;
}

export default function SponsorsMap({ sponsors }: { sponsors: Sponsor[] }) {
  const mapped = sponsors.filter(hasCoords);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const markersRef = useRef<Map<string, Leaflet.Marker>>(new Map());
  const layerRef = useRef<Leaflet.LayerGroup | null>(null);
  const fitRef = useRef<(() => void) | null>(null);
  const userMovedRef = useRef(false);
  const meLayerRef = useRef<Leaflet.LayerGroup | null>(null);
  const firstFixRef = useRef(true);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [locate, setLocate] = useState<LocateStatus>('off');
  const [notice, setNotice] = useState<string | null>(null);

  // Create the map once. Leaflet touches `window` when it loads, so it's
  // imported here rather than at the top of the file.
  useEffect(() => {
    let cancelled = false;
    const markers = markersRef.current;

    (async () => {
      const mod = await import('leaflet');
      const L = (mod as unknown as { default?: typeof Leaflet }).default ?? mod;
      if (cancelled || !containerRef.current || mapRef.current) return;

      // Phones: one finger scrolls the page, two fingers move and zoom the map.
      const touch = window.matchMedia('(pointer: coarse)').matches;
      const map = L.map(containerRef.current, {
        center: [43.6655, -79.39],
        zoom: 14,
        zoomControl: false,
        scrollWheelZoom: false,
        dragging: !touch,
        tapTolerance: 20,
      });
      L.control.zoom({ position: 'topright' }).addTo(map);
      L.tileLayer(tiles.url, tiles.options).addTo(map);
      // Drop Leaflet's own credit link; the Mapbox/OpenStreetMap credits, which
      // their terms require, stay.
      map.attributionControl.setPrefix(false);

      // Wheel zoom only after the visitor clicks into the map, so scrolling
      // past it never gets hijacked.
      map.on('focus', () => map.scrollWheelZoom.enable());
      map.on('blur', () => map.scrollWheelZoom.disable());

      const syncScale = () =>
        containerRef.current?.style.setProperty(
          '--pin-scale',
          String(pinScale(map.getZoom())),
        );
      map.on('zoomend', syncScale);
      syncScale();

      map.on('popupclose', () => setActive(null));
      map.on('dragstart', () => (userMovedRef.current = true));

      // "You are here": a dot plus a circle for the reported accuracy. The
      // position never leaves the browser.
      const meLayer = L.layerGroup().addTo(map);
      map.on('locationfound', (event: Leaflet.LocationEvent) => {
        meLayer.clearLayers();
        L.circle(event.latlng, {
          radius: event.accuracy,
          interactive: false,
          className: 'sponsor-me-accuracy',
        }).addTo(meLayer);
        L.marker(event.latlng, {
          interactive: false,
          keyboard: false,
          zIndexOffset: -1000,
          icon: L.divIcon({
            html: '<span class="sponsor-me-dot"></span>',
            className: 'sponsor-me',
            iconSize: [18, 18],
          }),
        }).addTo(meLayer);
        setLocate('on');

        if (!firstFixRef.current) return;
        firstFixRef.current = false;
        userMovedRef.current = true;
        // Frame the visitor with the nearest sponsor, unless they're far away.
        const nearest = Array.from(markersRef.current.values())
          .map(marker => marker.getLatLng())
          .sort(
            (a, b) => a.distanceTo(event.latlng) - b.distanceTo(event.latlng),
          )[0];
        if (!nearest || nearest.distanceTo(event.latlng) > FAR_AWAY_METERS) {
          setNotice('지금 위치가 토론토 매장들과 멀리 떨어져 있어요');
          return;
        }
        map.flyToBounds(L.latLngBounds([event.latlng, nearest]), {
          padding: [64, 64],
          maxZoom: 16,
          duration: 0.6,
        });
      });
      map.on('locationerror', (event: Leaflet.ErrorEvent) => {
        map.stopLocate();
        meLayer.clearLayers();
        setLocate('off');
        // 1 = permission denied (GeolocationPositionError.PERMISSION_DENIED).
        setNotice(
          event.code === 1
            ? '위치 권한이 꺼져 있어요. 브라우저 설정에서 허용해 주세요'
            : '현재 위치를 찾지 못했어요. 잠시 후 다시 시도해 주세요',
        );
      });

      // Re-measure when the box changes size (first layout, rotating a phone),
      // and re-frame the pins if the visitor hasn't moved the map yet.
      const resize = new ResizeObserver(() => {
        map.invalidateSize();
        if (!userMovedRef.current) fitRef.current?.();
      });
      resize.observe(containerRef.current);
      map.on('unload', () => resize.disconnect());

      leafletRef.current = L;
      mapRef.current = map;
      layerRef.current = L.layerGroup().addTo(map);
      meLayerRef.current = meLayer;
      setReady(true);
    })();

    return () => {
      cancelled = true;
      mapRef.current?.stopLocate();
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
      markers.clear();
    };
  }, []);

  // Redraw the pins whenever the category filter changes.
  const key = mapped.map(sponsor => sponsor.name).join('|');
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;

    layer.clearLayers();
    markersRef.current.clear();

    mapped.forEach(sponsor => {
      const marker = L.marker([sponsor.lat, sponsor.lng], {
        title: sponsor.name,
        alt: `${sponsor.name} 위치`,
        riseOnHover: true,
        icon: L.divIcon({
          html: pinElement(sponsor),
          className: 'sponsor-pin-anchor',
          iconSize: [40, 48],
          iconAnchor: [20, 48],
          popupAnchor: [0, -44],
        }),
      })
        .bindPopup(
          popupElement(sponsor),
          {
            // Not "sponsor-popup": ad blockers (EasyList) hide that class on
            // every site, which left the card invisible for their users.
            className: 'kcc-place-card',
            closeButton: true,
            autoPanPaddingTopLeft: [16, 56],
            // Right side clears the zoom and locate buttons.
            autoPanPaddingBottomRight: [56, 16],
          },
        )
        .on('popupopen', () => setActive(sponsor.name));
      // bindPopup makes a pin click toggle its popup. Some browsers (iOS
      // Safari in particular) can deliver one tap as two clicks, which opens
      // the popup and closes it straight away. A pin click only ever opens
      // it; the close button or a click on the map closes it.
      marker.off('click');
      marker.on('click', () => marker.openPopup());
      marker.addTo(layer);
      markersRef.current.set(sponsor.name, marker);
    });

    fitRef.current = () => {
      if (!mapped.length) return;
      map.fitBounds(L.latLngBounds(mapped.map(({ lat, lng }) => [lat, lng])), {
        padding: [48, 48],
        maxZoom: 16,
      });
    };
    userMovedRef.current = false;
    fitRef.current();
    // `key` stands in for `mapped`, which is a new array every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);

  const toggleLocate = () => {
    const map = mapRef.current;
    if (!map) return;
    if (locate !== 'off') {
      map.stopLocate();
      meLayerRef.current?.clearLayers();
      setLocate('off');
      return;
    }
    if (!('geolocation' in navigator)) {
      setNotice('이 브라우저에서는 위치 기능을 쓸 수 없어요');
      return;
    }
    firstFixRef.current = true;
    setNotice(null);
    setLocate('locating');
    map.locate({ watch: true, enableHighAccuracy: true, maximumAge: 10_000 });
  };

  // Notices disappear on their own after a few seconds.
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return (
    <div className="relative z-0 mt-8 overflow-hidden rounded-lg sm:mt-10 bg-white shadow-[0_16px_42px_-32px_rgba(5,60,140,0.5)] ring-1 ring-slate-200/70">
      {/* The map and its overlays; the chip list sits below. */}
      <div className="relative">
        <div
          ref={containerRef}
          role="region"
          aria-label="제휴 매장 지도"
          className="sponsor-map h-[340px] w-full bg-[#eef2f8] sm:h-[380px] lg:h-[420px]"
        />

        <p
          className={`pointer-events-none absolute left-3 top-3 z-[1000] hidden rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-slate-500 shadow-sm ring-1 ring-slate-200/70 transition-opacity [@media(pointer:coarse)]:block ${
            active ? 'opacity-0' : 'opacity-100'
          }`}
        >
          두 손가락으로 지도 이동
        </p>

        {/* Sits under Leaflet's zoom buttons and matches their look. */}
        <button
          type="button"
          onClick={toggleLocate}
          aria-pressed={locate !== 'off'}
          aria-label={locate === 'off' ? '내 위치 보기' : '내 위치 끄기'}
          title={locate === 'off' ? '내 위치 보기' : '내 위치 끄기'}
          className={`absolute right-[10px] top-[84px] z-[1000] flex h-[34px] w-[34px] items-center justify-center rounded border-2 border-[rgba(0,0,0,0.2)] bg-white bg-clip-padding transition-colors hover:bg-[#f4f4f4] focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(5,60,140,0.25)] ${
            locate === 'off' ? 'text-slate-700' : 'text-kcc-theme'
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className={`h-[18px] w-[18px] ${locate === 'locating' ? 'animate-pulse' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            <circle
              cx="10"
              cy="10"
              r="3"
              fill={locate === 'off' ? 'none' : 'currentColor'}
            />
            <circle cx="10" cy="10" r="6.5" />
            <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2" />
          </svg>
        </button>

        <p
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute bottom-8 left-1/2 z-[1000] max-w-[calc(100%-24px)] -translate-x-1/2 break-keep rounded-xl bg-slate-900/90 px-4 py-2.5 leading-snug text-center text-xs font-bold text-white shadow-lg transition-opacity ${
            notice ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {notice}
        </p>
      </div>

    </div>
  );
}
