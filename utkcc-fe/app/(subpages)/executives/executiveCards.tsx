import Image from 'next/image';
import { getPlaiceholder } from 'plaiceholder';
import PresidentModalButton from './presidentModal';
import SmallLogoImage from '@/public/assets/images/logo-nav.png';
import { deptList, execData } from '@/data/executives-data';

// Member cards and grouping, shared by the Executives page and the homepage's
// executives section.

export interface ExecInfo {
  imageSrc: string;
  position: string;
  name: string;
  program: string;
  intro: string[];
  id: number;
}

// TODO: optimize, rewrite using Object.groupBy when released
export function getExecutives() {
  const deptContent: { [dept: string]: any[] } = Object.fromEntries(
    deptList.map((deptName: string) => [deptName, []]),
  );

  execData.forEach((execInfo, i) => {
    deptContent[execInfo.dept].push({
      name: execInfo.name,
      program: execInfo.program,
      position: execInfo.position,
      imageSrc: execInfo.imageSrc,
      intro: execInfo.intro,
      id: i,
    } as ExecInfo);
  });

  return deptContent;
}

async function ExecutiveCell({
  imageSrc,
  position,
  name,
  program,
  intro,
  id,
  variant = 'tall',
}: ExecInfo & { variant?: CardVariant }) {
  // const blurImageUrl = await getBase64(getURL(imageSrc));

  // A plain portrait: a square photo with the name and role underneath and no
  // card box, like a company leadership page.
  if (variant === 'portrait') {
    return (
      <article className="group text-left">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100 ring-1 ring-inset ring-black/[0.06]">
          {imageSrc ? (
            <Image
              alt={`${name} executive headshot`}
              src={imageSrc}
              fill={true}
              sizes="(min-width: 640px) 240px, 50vw"
              className="border-0 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              key={id}
            />
          ) : (
            <div
              aria-label={`${name} executive headshot placeholder`}
              className="h-full w-full bg-gray-50"
            />
          )}
        </div>
        <div className="mt-3 px-0.5 lg:mt-4">
          <div className="text-base font-bold leading-tight text-black lg:text-lg">
            {name}
          </div>
          <div className="mt-0.5 text-[13px] text-slate-500 lg:text-sm">
            {formatPosition(position)}
          </div>
          <div className="mt-1.5 line-clamp-2 text-[11px] capitalize leading-snug text-slate-400 lg:text-xs">
            {program}
          </div>
          {intro !== undefined && intro.length !== 0 && (
            <PresidentModalButton position={position} name={name} intro={intro} />
          )}
        </div>
      </article>
    );
  }

  // A landscape staff ID badge, so a whole small team (one row per role) fits
  // on a laptop screen. The section heading names the department.
  if (variant === 'badge') {
    return (
      <article className="group relative flex h-[210px] overflow-hidden rounded-2xl border border-gray-200/80 bg-white text-left shadow-[0_10px_26px_-12px_rgba(5,60,140,0.22)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-14px_rgba(5,60,140,0.3)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <div className="flex min-w-0 flex-1 flex-col px-6 pb-8 pt-5">
          <div className="flex items-center gap-1.5">
            <Image
              src={SmallLogoImage}
              alt=""
              width={20}
              height={20}
              className="h-5 w-5"
            />
            <span className="text-[10px] font-bold tracking-[0.2em] text-kcc-theme">
              UTKCC
            </span>
          </div>
          <div className="mt-3.5">
            <div className="text-2xl font-bold leading-tight tracking-[0.18em] text-black">
              {name}
            </div>
            <div
              className={`mt-1 text-[10px] uppercase tracking-[0.16em] ${getRoleClass(
                position,
              )}`}
            >
              {formatPosition(position)}
            </div>
            <div className="mt-2.5 h-px w-12 bg-kcc-theme/70" />
            <div className="mt-2.5 line-clamp-2 text-xs capitalize leading-snug text-kcc-gray/60">
              {program}
            </div>
            {intro !== undefined && intro.length !== 0 && (
              <PresidentModalButton
                position={position}
                name={name}
                intro={intro}
              />
            )}
          </div>
        </div>
        <div className="relative w-[150px] shrink-0 overflow-hidden bg-gray-100">
          {imageSrc ? (
            <Image
              alt={`${name} executive headshot`}
              src={imageSrc}
              fill={true}
              sizes="150px"
              className="border-0 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              key={id}
            />
          ) : (
            <div
              aria-label={`${name} executive headshot placeholder`}
              className="h-full w-full bg-gray-50"
            />
          )}
        </div>
        {/* The badge's coloured strip, with a lighter fold on the right. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-3.5 bg-kcc-theme"
        >
          <span className="absolute inset-y-0 right-0 w-32 bg-[#2a63b8] [clip-path:polygon(38%_0,100%_0,100%_100%,0_100%)]" />
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.045)] transition-shadow duration-300 hover:shadow-[0_12px_30px_rgba(0,0,0,0.075)]">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {imageSrc ? (
          <Image
            alt={`${name} executive headshot`}
            src={imageSrc}
            fill={true}
            sizes={'100%'}
            // placeholder="blur"
            // blurDataURL={blurImageUrl}
            className="border-0 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
            key={id}
          />
        ) : (
          <div
            aria-label={`${name} executive headshot placeholder`}
            className="h-full w-full bg-gray-50"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-3.5 text-left lg:p-5">
        <div
          className={`text-[8px] uppercase tracking-[0.12em] lg:text-[11px] lg:tracking-[0.14em] ${getRoleClass(
            position,
          )}`}
        >
          {formatPosition(position)}
        </div>
        <div className="mt-1.5 text-base font-bold text-black lg:mt-2 lg:text-xl">
          {name}
        </div>
        <div className="mt-1 min-h-[2.1rem] text-[10px] capitalize leading-snug text-kcc-gray/60 lg:min-h-[1.25rem] lg:text-xs">
          {program}
        </div>
        {intro !== undefined && intro.length !== 0 && (
          <PresidentModalButton position={position} name={name} intro={intro} />
        )}
      </div>
    </article>
  );
}

function formatPosition(position: string) {
  return position
    .split(/([\s-])/)
    .map(part =>
      part === ' ' || part === '-'
        ? part
        : part.charAt(0).toUpperCase() + part.slice(1),
    )
    .join('');
}

function getRoleClass(position: string) {
  const normalizedPosition = position.toLowerCase();

  if (normalizedPosition.includes('president')) {
    return 'font-bold text-black';
  }
  if (normalizedPosition.includes('director')) {
    return 'font-bold text-black/80';
  }
  if (normalizedPosition.includes('manager')) {
    return 'font-bold text-kcc-gray';
  }
  if (normalizedPosition.includes('intern')) {
    return 'font-bold text-gray-400';
  }

  return 'font-bold text-kcc-gray/80';
}

export type CardVariant = 'tall' | 'badge' | 'portrait';

export function getDeptExecCells(
  deptExecList: ExecInfo[],
  variant: CardVariant = 'tall',
) {
  return deptExecList.map(
    ({ imageSrc, name, position, program, intro, id }) => (
      <ExecutiveCell
        key={id}
        variant={variant}
        imageSrc={imageSrc}
        name={name}
        position={position}
        program={program}
        intro={intro}
        id={id}
      />
    ),
  );
}

/**
 * Get the base64 blurred image url from the href source url
 */
async function getBase64(imageUrl: string) {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) {
      throw new Error(`Failed to fetch image: ${res.status} ${res.statusText}`);
    }

    const buffer = await res.arrayBuffer();
    const { base64 } = await getPlaiceholder(Buffer.from(buffer));
    return base64;
  } catch (e) {
    if (e instanceof Error) console.log(e.stack);
  }
}
