'use client'

import Image from 'next/image'

interface BrandMarkProps {
  compact?: boolean;
  onClick?: () => void;
}

export default function BrandMark({ compact = false, onClick }: BrandMarkProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-sm">
        <Image src="/meridian-emblem.png" alt="" width={32} height={32} />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none text-left">
          <span className="font-serif text-[1.05rem] font-medium tracking-tight text-[#211B16] min-[420px]:text-[1.2rem]">
            Meridian
          </span>
          <span className="hidden min-[420px]:block font-mono text-[9px] tracking-[0.2em] uppercase text-[#6E6154] mt-0.5">
            Living Map
          </span>
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="cursor-pointer transition-opacity hover:opacity-85"
      >
        {content}
      </button>
    );
  }

  return content;
}
