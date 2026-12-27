import Image, { StaticImageData } from 'next/image';
import EventsGalleryClip from './eventsGalleryClip';

import formalBalloons from '@/public/assets/images/events/gallery/formal-balloons.jpg';
import formalDesserts from '@/public/assets/images/events/gallery/formal-desserts.jpg';
import formalGroup from '@/public/assets/images/events/gallery/formal-group.jpg';
import parkGroup from '@/public/assets/images/events/gallery/park-group.jpg';
import parkPorch from '@/public/assets/images/events/gallery/park-porch.jpg';
import parkWave from '@/public/assets/images/events/gallery/park-wave.jpg';
import socialBoard from '@/public/assets/images/events/gallery/social-board.jpg';
import socialLivingRoom from '@/public/assets/images/events/gallery/social-living-room.jpg';

// Every tile is cropped to one of two shapes so the columns share a rhythm.
type Shape = 'portrait' | 'landscape';

const aspectRatios: Record<Shape, string> = {
  portrait: '4 / 5',
  landscape: '4 / 3',
};

type Tile =
  | { kind: 'photo'; src: StaticImageData; shape: Shape; alt: string }
  | { kind: 'clip'; name: string; shape: Shape; alt: string };

const photo = (src: StaticImageData, shape: Shape, alt: string): Tile => ({
  kind: 'photo',
  src,
  shape,
  alt,
});

const clip = (name: string, shape: Shape, alt: string): Tile => ({
  kind: 'clip',
  name,
  shape,
  alt,
});

// Each column holds two portrait and two landscape tiles, so all three end up
// the same height and loop seamlessly. Keep that balance when swapping shots.
const columns: Tile[][] = [
  [
    photo(parkGroup, 'landscape', 'UTKCC members posing for a group photo in the park'),
    photo(formalDesserts, 'portrait', 'Dessert table at the formal night'),
    clip('crowd-games', 'landscape', 'A packed room cheering during social games'),
    photo(socialLivingRoom, 'portrait', 'Members hanging out at a house social'),
  ],
  [
    photo(formalBalloons, 'portrait', 'Members chatting in front of gold KCC balloons'),
    photo(parkWave, 'landscape', 'Members in UofT varsity jackets waving'),
    clip('food-spread', 'portrait', 'Chicken, tteokbokki and pizza laid out for a social'),
    photo(formalGroup, 'landscape', 'Group photo at the UTKCC formal night'),
  ],
  [
    photo(socialBoard, 'landscape', 'Members playing a UTKCC board game'),
    clip('park-day', 'portrait', 'Members playing a running game in the park'),
    clip('stage-performance', 'landscape', 'Members performing in front of the crowd'),
    photo(parkPorch, 'portrait', 'Members gathering outside before an event'),
  ],
];

const columnClassNames = [
  'events-gallery-column',
  'events-gallery-column events-gallery-column-reverse',
  'events-gallery-column events-gallery-column-slow hidden sm:block',
];

export default function EventsGallery({
  heightClassName = 'h-[440px] sm:h-[520px] lg:h-[min(64vh,520px)] xl:h-[min(64vh,600px)]',
}: {
  heightClassName?: string;
}) {
  return (
    <div
      className={`events-gallery relative w-full overflow-hidden ${heightClassName}`}
    >
      <div className="absolute inset-0 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:gap-3">
        {columns.map((tiles, i) => (
          <div key={i} className={columnClassNames[i]}>
            <div className="events-gallery-track">
              {[...tiles, ...tiles].map((tile, j) => {
                const isCopy = j >= tiles.length;
                const alt = isCopy ? '' : tile.alt;
                const aspectRatio = aspectRatios[tile.shape];
                return (
                  <div
                    key={j}
                    className="events-gallery-tile pb-2.5 lg:pb-3"
                    aria-hidden={isCopy || undefined}
                  >
                    {tile.kind === 'photo' ? (
                      <div className="relative overflow-hidden rounded-xl bg-gray-100">
                        <Image
                          src={tile.src}
                          alt={alt}
                          placeholder="blur"
                          quality={88}
                          sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
                          className="block h-auto w-full object-cover"
                          style={{ aspectRatio }}
                        />
                        <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/5" />
                      </div>
                    ) : (
                      <EventsGalleryClip
                        src={`/assets/videos/events/${tile.name}.mp4`}
                        poster={`/assets/videos/events/${tile.name}.jpg`}
                        aspectRatio={aspectRatio}
                        label={alt || undefined}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
