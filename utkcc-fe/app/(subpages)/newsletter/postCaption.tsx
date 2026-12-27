'use client';

import { useState } from 'react';

// Instagram-style caption: starts as a short preview that ends in "…", and
// "더 보기" opens the rest.
export default function PostCaption({
  emoji,
  title,
  lines,
  hashtags,
}: {
  emoji: string;
  title: string;
  lines: string[];
  hashtags: string[];
}) {
  const [expanded, setExpanded] = useState(false);
  const [opening, ...rest] = lines;

  const heading = (
    <>
      <span className="mr-1.5 font-semibold text-slate-900">utkccmedia</span>
      {emoji} {title}
    </>
  );

  return (
    <div className="text-[13px] leading-[1.55] text-slate-800">
      {expanded ? (
        <div className="space-y-3">
          <p className="break-keep">{heading}</p>
          {lines.map(line => (
            <p key={line} className="whitespace-pre-line break-keep">
              {line}
            </p>
          ))}
          <p className="flex flex-wrap gap-x-1.5 text-[#00376b]">
            {hashtags.map(tag => (
              <span key={tag}>{tag}</span>
            ))}
          </p>
        </div>
      ) : (
        <>
          {/* phones and narrow laptops, where space is tight: two lines */}
          <p className="line-clamp-2 break-keep sm:hidden lg:line-clamp-2 xl:hidden">
            {heading} {opening}
          </p>

          {/* otherwise there is room next to the cover for a little more */}
          <div className="hidden space-y-3 sm:block lg:hidden xl:block">
            <p className="break-keep">{heading}</p>
            <p className="break-keep">{opening}</p>
            <p className="line-clamp-3 break-keep">{rest.join(' ')}</p>
          </div>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-0.5 text-slate-500 hover:text-slate-800 sm:mt-1"
          >
            더 보기
          </button>
        </>
      )}
    </div>
  );
}
