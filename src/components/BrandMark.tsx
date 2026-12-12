'use client'

interface BrandMarkProps {
  compact?: boolean;
  onClick?: () => void;
}

export default function BrandMark({ compact = false, onClick }: BrandMarkProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-[#211B16] text-[#F6F1E7] shadow-sm">
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" aria-hidden="true">
          <polygon
            points="14,2.5 23.8,8.2 23.8,19.8 14,25.5 4.2,19.8 4.2,8.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          <polygon
            points="14,6.5 20.4,10.2 20.4,17.8 14,21.5 7.6,17.8 7.6,10.2"
            fill="#C85A32"
            fillOpacity="0.32"
            stroke="#E8A252"
            strokeWidth="1.4"
          />
          <circle cx="14" cy="14" r="2.2" fill="#F6F1E7" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none text-left">
          <span className="font-serif text-[1.2rem] font-medium tracking-tight text-[#211B16]">
            Meridian
          </span>
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-[#8F8274] mt-0.5">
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
