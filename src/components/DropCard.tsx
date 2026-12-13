import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookmarkSimple,
  Check,
  Copy,
  Flame,
  ShareNetwork,
  WarningOctagon,
} from '@phosphor-icons/react';
import { TOPIC_MAP, type DropItem } from '../data/vaultIndex';
import { at, ticks, PALETTE } from '../lib/sakugaFx';
import { SakugaButton } from './SakugaButton';
import { SiteFavicon } from './SiteFavicon';

async function copyUrl(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // fallback
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}

interface DropCardProps {
  item: DropItem;
  saved: boolean;
  highlighted?: boolean;
  viewMode?: 'grid' | 'list';
  onToggleSave: (id: string) => void;
  onTagClick?: (tag: string) => void;
}

export function DropCard({
  item,
  saved,
  highlighted = false,
  viewMode = 'grid',
  onToggleSave,
  onTagClick,
}: DropCardProps) {
  const [copied, setCopied] = useState(false);
  const [doneSignal, setDoneSignal] = useState(0);
  const timerRef = useRef<number | null>(null);
  const saveBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const topicMeta = TOPIC_MAP[item.topic];
  const isNsfw = !!item.nsfw;

  const handleCopy = async () => {
    await copyUrl(item.url);
    setCopied(true);
    setDoneSignal((n) => n + 1);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1650);
  };

  const handleSave = () => {
    if (saveBtnRef.current) {
      const c = at(saveBtnRef.current);
      ticks(c.x, c.y - 6, {
        dir: -Math.PI / 2,
        n: 3,
        r: 6,
        len: 10,
        fan: 0.45,
        life: 0.38,
        color: isNsfw ? PALETTE.nsfw : PALETTE.accent,
      });
    }
    onToggleSave(item.id);
  };

  const shareText = encodeURIComponent(`${item.name} — ${item.tweetHook}\n${item.url}`);
  const shareUrl = `https://x.com/intent/tweet?text=${shareText}`;

  if (viewMode === 'list') {
    return (
      <article
        id={item.id}
        className={`drop-card drop-card--row px-3.5 py-3 sm:px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
          isNsfw ? 'drop-card--nsfw' : ''
        } ${highlighted ? 'drop-card--highlighted' : ''}`}
      >
        <div className="flex items-start md:items-center gap-3 min-w-0 flex-1">
          <span className="hidden sm:inline-block font-mono-tech text-[11px] font-semibold text-[#94A3B8] w-9 shrink-0">
            #{item.indexCode}
          </span>

          <SiteFavicon domain={item.domain} name={item.name} nsfw={isNsfw} size="sm" />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-display text-[15.5px] font-bold tracking-[-0.02em] text-[#0B0D11] no-underline transition-colors ${
                  isNsfw ? 'hover:text-[#DC2626]' : 'hover:text-[#1A56DB]'
                }`}
              >
                {item.name}
              </a>
              <span className="font-mono-tech text-[11px] font-medium text-[#64748B] truncate max-w-[170px]">
                {item.domain}
              </span>
              <span
                className={`font-mono-tech text-[9.5px] font-bold uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[5px] shrink-0 ${
                  isNsfw
                    ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                    : 'bg-[#EFF6FF] text-[#1A56DB] border border-[#BFDBFE]'
                }`}
              >
                {topicMeta.shortLabel}
              </span>
              {item.featured && !isNsfw && (
                <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-[5px] bg-[#0B0D11] text-[#FFFFFF] shrink-0">
                  <Flame size={9} weight="fill" aria-hidden="true" />
                  <span>Viral</span>
                </span>
              )}
              {isNsfw && (
                <span className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-[5px] bg-[#DC2626] text-[#FFFFFF] shrink-0">
                  <WarningOctagon size={9} weight="fill" aria-hidden="true" />
                  <span>18+</span>
                </span>
              )}
            </div>
            <p className="text-[12.5px] font-medium text-[#475569] mt-0.5 m-0 md:truncate">
              {item.tweetHook}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0 pl-10 md:pl-0">
          <button
            ref={saveBtnRef}
            type="button"
            onClick={handleSave}
            aria-label={saved ? `Remove ${item.name} from bookmarks` : `Bookmark ${item.name}`}
            aria-pressed={saved}
            className={`p-1.5 rounded-[7px] border transition-colors cursor-pointer shrink-0 ${
              saved
                ? isNsfw
                  ? 'bg-[#DC2626] text-[#FFFFFF] border-[#991B1B]'
                  : 'bg-[#1A56DB] text-[#FFFFFF] border-[#1443AD]'
                : 'bg-[#F7F8FA] text-[#64748B] border-[#E2E7F0] hover:text-[#0B0D11] hover:border-[#CBD5E1]'
            }`}
          >
            <BookmarkSimple size={14} weight={saved ? 'fill' : 'bold'} />
          </button>

          <SakugaButton
            variant="compact"
            onClick={handleCopy}
            isActive={copied && !isNsfw}
            isNsfw={copied && isNsfw}
            doneSignal={doneSignal}
            ariaLabel={`Copy URL for ${item.name}`}
          >
            <span className="inline-flex items-center gap-1.5">
              {copied ? (
                <Check size={12} weight="bold" aria-hidden="true" />
              ) : (
                <Copy size={12} weight="bold" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </span>
          </SakugaButton>

          <SakugaButton
            variant="compact"
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            isActive={!isNsfw && !!item.featured}
            isNsfw={isNsfw}
            ariaLabel={`Open ${item.name}`}
          >
            <span className="inline-flex items-center gap-1">
              <span>Visit</span>
              <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
            </span>
          </SakugaButton>
        </div>
      </article>
    );
  }

  return (
    <article
      id={item.id}
      className={`drop-card flex flex-col justify-between p-4 sm:p-5 ${
        isNsfw ? 'drop-card--nsfw' : ''
      } ${highlighted ? 'drop-card--highlighted' : ''}`}
    >
      <div>
        {/* Card Header: Index + Topic Pill + Badges + Bookmark */}
        <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#EEF1F6]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-tech text-[11px] font-semibold text-[#64748B]">
              #{item.indexCode}
            </span>
            <span
              className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.06em] px-2 py-0.5 rounded-[5px] truncate ${
                isNsfw
                  ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                  : 'bg-[#EFF6FF] text-[#1A56DB] border border-[#BFDBFE]'
              }`}
            >
              {topicMeta.shortLabel}
            </span>
            {item.featured && !isNsfw && (
              <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[5px] bg-[#0B0D11] text-[#FFFFFF] shrink-0">
                <Flame size={10} weight="fill" aria-hidden="true" />
                <span>Viral</span>
              </span>
            )}
            {isNsfw && (
              <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[5px] bg-[#DC2626] text-[#FFFFFF] shrink-0">
                <WarningOctagon size={10} weight="fill" aria-hidden="true" />
                <span>18+</span>
              </span>
            )}
          </div>

          <button
            ref={saveBtnRef}
            type="button"
            onClick={handleSave}
            aria-label={saved ? `Remove ${item.name} from bookmarks` : `Bookmark ${item.name}`}
            aria-pressed={saved}
            className={`p-1.5 rounded-[7px] border transition-colors cursor-pointer shrink-0 ${
              saved
                ? isNsfw
                  ? 'bg-[#DC2626] text-[#FFFFFF] border-[#991B1B]'
                  : 'bg-[#1A56DB] text-[#FFFFFF] border-[#1443AD]'
                : 'bg-[#F7F8FA] text-[#64748B] border-[#E2E7F0] hover:text-[#0B0D11] hover:border-[#CBD5E1]'
            }`}
          >
            <BookmarkSimple size={15} weight={saved ? 'fill' : 'bold'} />
          </button>
        </div>

        {/* Site Favicon + Title & Domain Lockup */}
        <div className="flex items-center gap-3">
          <SiteFavicon domain={item.domain} name={item.name} nsfw={isNsfw} size="md" />
          <div className="min-w-0">
            <h3 className="font-display text-[18.5px] font-bold tracking-[-0.025em] leading-snug text-[#0B0D11] truncate m-0">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`text-inherit no-underline transition-colors ${
                  isNsfw ? 'hover:text-[#DC2626]' : 'hover:text-[#1A56DB]'
                }`}
              >
                {item.name}
              </a>
            </h3>
            <p className="font-mono-tech text-[11.5px] font-medium text-[#64748B] m-0 mt-0.5 truncate">
              {item.domain}
            </p>
          </div>
        </div>

        {/* Viral Tweet-Style Hook Copy */}
        <p className="text-[13.5px] font-medium leading-[1.58] text-[#334155] mt-3 mb-3.5">
          {item.tweetHook}
        </p>

        {/* Interactive Tag Pills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {item.tags.map((tag) =>
            onTagClick ? (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick(tag)}
                title={`Filter by ${tag}`}
                className="font-mono-tech text-[10.5px] font-medium px-2 py-0.5 rounded-[5px] bg-[#F7F8FA] border border-[#E2E7F0] text-[#475569] hover:border-[#1A56DB] hover:text-[#1A56DB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
              >
                {tag}
              </button>
            ) : (
              <span
                key={tag}
                className="font-mono-tech text-[10.5px] font-medium px-2 py-0.5 rounded-[5px] bg-[#F7F8FA] border border-[#E2E7F0] text-[#475569]"
              >
                {tag}
              </span>
            )
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EEF1F6]">
        <div className="flex items-center gap-2">
          <SakugaButton
            variant="compact"
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            isActive={!isNsfw && !!item.featured}
            isNsfw={isNsfw}
            ariaLabel={`Open ${item.name}`}
          >
            <span className="inline-flex items-center gap-1.5">
              <span>Visit</span>
              <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
            </span>
          </SakugaButton>

          <SakugaButton
            variant="compact"
            onClick={handleCopy}
            isActive={copied && !isNsfw}
            isNsfw={copied && isNsfw}
            doneSignal={doneSignal}
            ariaLabel={`Copy URL for ${item.name}`}
          >
            <span className="inline-flex items-center gap-1.5">
              {copied ? (
                <Check size={13} weight="bold" aria-hidden="true" />
              ) : (
                <Copy size={13} weight="bold" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </span>
          </SakugaButton>
        </div>

        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`Share ${item.name} on X`}
          aria-label={`Share ${item.name} on X`}
          className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold text-[#64748B] hover:text-[#1A56DB] no-underline transition-colors"
        >
          <ShareNetwork size={13} weight="bold" />
          <span>Share</span>
        </a>
      </div>
    </article>
  );
}
