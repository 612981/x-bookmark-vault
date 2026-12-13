import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, MagnifyingGlass, ShieldWarning, X } from '@phosphor-icons/react';
import { ALL_DROPS, TOPIC_MAP, type DropItem } from '../data/vaultIndex';
import { SiteFavicon } from './SiteFavicon';

interface CommandPaletteProps {
  open: boolean;
  nsfwEnabled: boolean;
  onClose: () => void;
  onSelectDrop: (item: DropItem) => void;
}

export function CommandPalette({
  open,
  nsfwEnabled,
  onClose,
  onSelectDrop,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = ALL_DROPS.filter((d) => !d.nsfw || nsfwEnabled);
    if (!q) {
      return pool.filter((d) => d.featured).slice(0, 12);
    }
    return pool
      .filter((d) => {
        const hay = `${d.name} ${d.domain} ${d.tweetHook} ${TOPIC_MAP[d.topic].label} ${d.tags.join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 24);
  }, [query, nsfwEnabled]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(results.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onSelectDrop(results[activeIndex]);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, onClose, onSelectDrop]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-[#0B0D11]/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick command search"
    >
      <div
        className="w-full max-w-[640px] bg-[#FFFFFF] border-2 border-[#0B0D11] rounded-[16px] shadow-[0_24px_64px_rgba(11,13,17,0.3)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E2E7F0]">
          <MagnifyingGlass size={18} weight="bold" className="text-[#1A56DB] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Jump to any of ${nsfwEnabled ? ALL_DROPS.length : ALL_DROPS.filter((d) => !d.nsfw).length} sites, tools, or topics...`}
            className="flex-1 bg-transparent border-0 text-[15px] font-medium text-[#0B0D11] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-[6px] text-[#64748B] hover:text-[#0B0D11] hover:bg-[#F1F5F9] border-0 bg-transparent cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[56vh] overflow-y-auto p-2 space-y-1">
          {results.length > 0 ? (
            results.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelectDrop(item);
                    onClose();
                  }}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] cursor-pointer transition-colors ${
                    selected ? 'bg-[#EFF6FF] text-[#0B0D11]' : 'hover:bg-[#F7F8FA]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SiteFavicon
                      domain={item.domain}
                      name={item.name}
                      nsfw={item.nsfw}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-[14px] font-bold text-[#0B0D11] truncate">
                          {item.name}
                        </span>
                        <span
                          className={`font-mono-tech text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded-[4px] shrink-0 ${
                            item.nsfw
                              ? 'bg-[#FEF2F2] text-[#DC2626]'
                              : 'bg-[#EFF6FF] text-[#1A56DB]'
                          }`}
                        >
                          {TOPIC_MAP[item.topic].shortLabel}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#475569] truncate m-0 mt-0.5">
                        {item.tweetHook}
                      </p>
                    </div>
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#1A56DB] hover:text-[#1A56DB] font-mono-tech text-[11px] font-semibold text-[#0B0D11] no-underline shrink-0"
                  >
                    <span>Open</span>
                    <ArrowUpRight size={12} weight="bold" />
                  </a>
                </div>
              );
            })
          ) : (
            <div className="py-10 text-center text-[13.5px] text-[#64748B]">
              No sites matched &ldquo;{query}&rdquo;.
              {!nsfwEnabled && (
                <div className="inline-flex items-center gap-1.5 mt-2 text-[12px] text-[#DC2626]">
                  <ShieldWarning size={14} weight="bold" />
                  <span>18+ sites are hidden while 18+ toggle is OFF.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 bg-[#F7F8FA] border-t border-[#E2E7F0] flex items-center justify-between text-[11px] font-mono-tech text-[#64748B]">
          <span>↑↓ Navigate · Enter Jump to card · Esc Close</span>
          <span>{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
