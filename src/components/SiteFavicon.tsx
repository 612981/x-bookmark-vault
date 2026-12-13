import { useState } from 'react';

interface SiteFaviconProps {
  domain: string;
  name: string;
  nsfw?: boolean;
  size?: 'sm' | 'md';
  eager?: boolean;
}

export function SiteFavicon({
  domain,
  name,
  nsfw = false,
  size = 'md',
  eager = false,
}: SiteFaviconProps) {
  const [failed, setFailed] = useState(false);
  const letter = name.replace(/[^A-Za-z0-9]/g, '').slice(0, 1).toUpperCase() || 'W';
  const dim = size === 'sm' ? 'w-7 h-7 rounded-[7px]' : 'w-9 h-9 rounded-[9px]';
  const imgDim = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 border overflow-hidden select-none ${dim} ${
        nsfw
          ? 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'
          : 'bg-[#F7F8FA] border-[#E2E7F0] text-[#1A56DB]'
      }`}
    >
      {!failed ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className={`${imgDim} object-contain`}
        />
      ) : (
        <span className="font-display text-[13px] font-bold">{letter}</span>
      )}
    </span>
  );
}
