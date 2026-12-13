import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  LockKey,
  LockKeyOpen,
  SealCheck,
  X,
} from '@phosphor-icons/react';
import {
  GATE_CONFIG,
  validatePastedPostUrl,
  type GateAccount,
} from '../config/gateConfig';
import { VAULT_COUNTS } from '../data/vaultIndex';

interface UnlockGateProps {
  onUnlock: () => void;
}

type ModalPhase = 'idle' | 'loading' | 'follow' | 'unlocked';

const LOADING_STEPS = [
  'Reading the post',
  'Matching your resource',
  'Loading your resource',
] as const;

function XMarkIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function UnlockGate({ onUnlock }: UnlockGateProps) {
  const [postUrl, setPostUrl] = useState('');
  const [errorReason, setErrorReason] = useState<string | null>(null);
  const [showSuggestion, setShowSuggestion] = useState(false);

  const [phase, setPhase] = useState<ModalPhase>('idle');
  const [loadingStep, setLoadingStep] = useState(0);
  const [dotCount, setDotCount] = useState(1);

  const [tappedFollows, setTappedFollows] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(GATE_CONFIG.followStorageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Follow confirm timer state machine (exact dsrx 3-second sweeping lockFill)
  const [confirmState, setConfirmState] = useState<'locked' | 'filling' | 'ready'>('locked');
  const [earlyError, setEarlyError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(GATE_CONFIG.followStorageKey, JSON.stringify(tappedFollows));
    } catch {
      // ignore storage errors
    }
  }, [tappedFollows]);

  // Animated dots during loading modal
  useEffect(() => {
    if (phase !== 'loading') return;
    const id = window.setInterval(() => {
      setDotCount((d) => (d % 3) + 1);
    }, 380);
    return () => window.clearInterval(id);
  }, [phase]);

  // Escape key closes follower modal
  useEffect(() => {
    if (phase !== 'follow') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearAllTimers();
        setPhase('idle');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const allAccountsTapped = GATE_CONFIG.accounts.every((a) => !!tappedFollows[a.id]);

  // When entering 'follow' modal or once both accounts are tapped, run the 3s lockFill timer
  useEffect(() => {
    if (phase !== 'follow') return;

    if (allAccountsTapped) {
      setEarlyError(null);
      setConfirmState((prev) => {
        if (prev === 'ready') return 'ready';
        return 'filling';
      });
    } else {
      setConfirmState('locked');
    }
  }, [phase, allAccountsTapped]);

  useEffect(() => {
    if (phase !== 'follow' || confirmState !== 'filling') return;
    const id = window.setTimeout(() => {
      setConfirmState('ready');
    }, 3000);
    timersRef.current.push(id);
    return () => window.clearTimeout(id);
  }, [phase, confirmState]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = validatePastedPostUrl(postUrl);
    if (!check.valid) {
      setErrorReason(check.reason ?? 'No resource is tied to this link.');
      setShowSuggestion(true);
      return;
    }

    setErrorReason(null);
    setShowSuggestion(false);
    clearAllTimers();
    setLoadingStep(0);
    setPhase('loading');

    const t1 = window.setTimeout(() => setLoadingStep(1), 700);
    const t2 = window.setTimeout(() => setLoadingStep(2), 1400);
    const t3 = window.setTimeout(() => {
      setLoadingStep(3);
      setPhase('follow');
      setEarlyError(null);
    }, 2250);

    timersRef.current.push(t1, t2, t3);
  };

  const handleFollowTap = (account: GateAccount) => {
    setEarlyError(null);
    setTappedFollows((prev) => ({ ...prev, [account.id]: true }));
  };

  const handleAlreadyFollowed = () => {
    if (confirmState !== 'ready') {
      setShaking(false);
      window.requestAnimationFrame(() => setShaking(true));
      const t = window.setTimeout(() => setShaking(false), 420);
      timersRef.current.push(t);
      setEarlyError(
        allAccountsTapped
          ? 'Hang tight — verifying your follows...'
          : 'Follow both accounts first, then come back here.'
      );
      return;
    }

    setEarlyError(null);
    setPhase('unlocked');
    const t = window.setTimeout(() => {
      onUnlock();
    }, 680);
    timersRef.current.push(t);
  };

  const preview = GATE_CONFIG.requiredPostPreview;
  const activeStepNumber = !tappedFollows[GATE_CONFIG.accounts[0].id]
    ? 1
    : !tappedFollows[GATE_CONFIG.accounts[1].id]
      ? 2
      : 3;

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0C] text-[#EDEDEE] flex flex-col justify-between selection:bg-[#8FBFFF]/30 selection:text-[#EDEDEE]">
      {/* STAGE 1 — Minimal Dedicated Link-Paste Gate Page */}
      <main className="w-full max-w-[560px] mx-auto px-5 pt-14 sm:pt-20 pb-14 flex-1">
        {/* Creator Lockup */}
        <div
          className="dsrx-rise flex items-center justify-between gap-3 mb-9"
          style={{ animationDelay: '40ms' }}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center -space-x-2.5">
              {GATE_CONFIG.accounts.map((acc) => (
                <a
                  key={acc.id}
                  href={acc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-full ring-2 ring-[#0B0B0C] hover:z-10 transition-transform hover:scale-105"
                  title={`${acc.displayName} (${acc.handle})`}
                >
                  <img
                    src={acc.avatar}
                    alt={acc.displayName}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover border border-[#26262A]"
                  />
                </a>
              ))}
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-[#EDEDEE]">
                <span>Forha &amp; awful</span>
                <SealCheck size={14} weight="fill" className="text-[#8FBFFF]" aria-hidden="true" />
              </div>
              <div className="text-[12.5px] text-[#9B9BA1] mt-0.5">
                @Forhanvv · @itsawful911
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#131315] border border-[#26262A] font-mono-tech text-[10.5px] font-medium text-[#9B9BA1]">
            <LockKey size={12} weight="bold" className="text-[#8FBFFF]" />
            <span>{VAULT_COUNTS.total} Sites</span>
          </span>
        </div>

        {/* Editorial Serif Headline */}
        <h1
          className="dsrx-rise font-serif-editorial text-[46px] sm:text-[58px] font-normal tracking-[-0.02em] leading-[1.02] text-[#EDEDEE] m-0"
          style={{ animationDelay: '100ms' }}
        >
          Paste the link to the post
          <br />
          <span className="italic text-[#9B9BA1]">you came from</span>
        </h1>

        <p
          className="dsrx-rise text-[17px] text-[#9B9BA1] mt-4 mb-8 leading-relaxed"
          style={{ animationDelay: '160ms' }}
        >
          and get the {VAULT_COUNTS.total}-site Bookmark Vault from it.
        </p>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="dsrx-rise bg-[#131315] border border-[#26262A] rounded-[24px] p-2.5 flex flex-col sm:flex-row gap-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
          style={{ animationDelay: '220ms' }}
        >
          <input
            id="dsrx-post-input"
            type="url"
            value={postUrl}
            onChange={(e) => {
              setPostUrl(e.target.value);
              if (errorReason) setErrorReason(null);
            }}
            aria-label="Link to the X post"
            placeholder="https://x.com/Forhanvv/status/..."
            className="flex-1 h-14 px-4 rounded-[16px] bg-[#1A1A1D] border border-[#26262A] focus:border-[#8FBFFF] text-[14.5px] text-[#EDEDEE] placeholder:text-[#77777E] focus:outline-none transition-colors"
          />
          <button
            type="submit"
            className="h-14 px-7 rounded-[16px] bg-[#8FBFFF] hover:bg-[#ACD0FF] active:scale-[0.985] text-[#0B0B0C] font-semibold text-[15px] border-0 cursor-pointer transition-all shrink-0"
          >
            Get resource
          </button>
        </form>

        {/* Helper Line + Direct Post Shortcut */}
        <div
          className="dsrx-rise flex flex-wrap items-center justify-between gap-2 mt-3.5 text-[13.5px] text-[#9B9BA1]"
          style={{ animationDelay: '260ms' }}
        >
          <p className="m-0">
            On the post, tap the share icon, then{' '}
            <strong className="text-[#EDEDEE] font-semibold">Copy link</strong>.
          </p>
          <a
            href={GATE_CONFIG.requiredPostUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#8FBFFF] hover:text-[#ACD0FF] no-underline transition-colors shrink-0"
          >
            <span>Open the post</span>
            <ArrowUpRight size={13} weight="bold" />
          </a>
        </div>

        {/* Invalid / Wrong Link Error + "Maybe you meant this one" X Post Card */}
        {errorReason && (
          <div className="mt-6 space-y-4 dsrx-loader-in">
            <div className="flex items-center gap-2 text-[14px] text-[#FF8F8F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF8F8F] shrink-0" />
              <span>{errorReason}</span>
            </div>

            {showSuggestion && (
              <div>
                <p className="text-[14px] font-semibold text-[#EDEDEE] mb-3 mt-0">
                  Maybe you meant this one:
                </p>

                <div className="bg-[#131315] border border-[#26262A] rounded-[20px] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={preview.authorAvatar}
                        alt={preview.authorName}
                        width={36}
                        height={36}
                        className="w-9 h-9 rounded-full object-cover border border-[#26262A] shrink-0"
                      />
                      <div className="min-w-0 leading-tight">
                        <div className="flex items-center gap-1 text-[14px] font-semibold text-[#EDEDEE]">
                          <span className="truncate">{preview.authorName}</span>
                          <SealCheck
                            size={13}
                            weight="fill"
                            className="text-[#8FBFFF] shrink-0"
                          />
                        </div>
                        <div className="text-[12px] text-[#77777E] truncate">
                          {preview.authorHandle}
                        </div>
                      </div>
                    </div>
                    <XMarkIcon className="w-4 h-4 text-[#EDEDEE] shrink-0" />
                  </div>

                  <p className="text-[14px] leading-[1.55] text-[#EDEDEE]/90 m-0 mb-4">
                    {preview.excerpt}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#26262A]">
                    <span className="font-mono-tech text-[11px] text-[#9B9BA1]">
                      {VAULT_COUNTS.total} Sites · {VAULT_COUNTS.topics} Topics · ⌘K Search
                    </span>
                    <a
                      href={GATE_CONFIG.requiredPostUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#1A1A1D] hover:bg-[#242429] border border-[#3A3A40] text-[13px] font-semibold text-[#EDEDEE] no-underline transition-colors"
                    >
                      <span>Open the post</span>
                      <ArrowUpRight size={13} weight="bold" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* HOW IT WORKS Section */}
        <div
          className="dsrx-rise mt-14 pt-2 text-center"
          style={{ animationDelay: '320ms' }}
        >
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#77777E] mb-5">
            How it works
          </div>

          <div className="max-w-[330px] mx-auto rounded-[28px] bg-[#131315] border border-[#26262A] p-5 text-left shadow-[0_18px_48px_rgba(0,0,0,0.4)]">
            <div className="space-y-3.5">
              {[
                {
                  num: '1',
                  title: 'Copy the X post link',
                  desc: 'Tap Share → Copy link on the post from @Forhanvv.',
                },
                {
                  num: '2',
                  title: 'Paste it above & submit',
                  desc: 'Hit Get resource to verify the post match.',
                },
                {
                  num: '3',
                  title: 'Follow both accounts',
                  desc: `Unlock all ${VAULT_COUNTS.total} curated sites + ⌘K search.`,
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="flex items-start gap-3 p-3 rounded-[16px] bg-[#1A1A1D] border border-[#26262A]"
                >
                  <span className="w-6 h-6 rounded-full bg-[#8FBFFF] text-[#0B0B0C] font-mono-tech text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {step.num}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-[#EDEDEE] leading-snug">
                      {step.title}
                    </div>
                    <div className="text-[12px] text-[#9B9BA1] mt-0.5 leading-relaxed">
                      {step.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Subtle Vault Contents Teaser */}
            <div className="mt-4 pt-3.5 border-t border-[#26262A] flex items-center justify-between font-mono-tech text-[10.5px] text-[#77777E]">
              <span>AI · 4K · UI · OSINT · 18+</span>
              <span className="text-[#8FBFFF]">{VAULT_COUNTS.total} links</span>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="py-7 px-5 text-center text-[13px] text-[#77777E]">
        <span>More free stuff on X · </span>
        <a
          href={GATE_CONFIG.accounts[0].url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#9B9BA1] hover:text-[#EDEDEE] no-underline transition-colors"
        >
          @Forhanvv
        </a>
        <span> &amp; </span>
        <a
          href={GATE_CONFIG.accounts[1].url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#9B9BA1] hover:text-[#EDEDEE] no-underline transition-colors"
        >
          @itsawful911
        </a>
      </footer>

      {/* STAGE 2A — 3-Step Blurred Loading Modal */}
      {phase === 'loading' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0C]/80 backdrop-blur-md px-5 dsrx-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Loading your resource"
        >
          <div className="w-full max-w-[380px] bg-[#131315] border border-[#26262A] rounded-[24px] p-7 dsrx-loader-in shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
            {/* Orbiting Loader Icon */}
            <div className="relative w-16 h-16 mx-auto mb-5 rounded-full bg-[#1A1A1D] border border-[#26262A] flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8FBFFF] animate-pulse" />
              <span className="absolute inset-0 dsrx-orbit">
                <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#8FBFFF] shadow-[0_0_12px_rgba(143,191,255,0.85)]" />
              </span>
            </div>

            <h2 className="font-serif-editorial text-[32px] font-normal text-center text-[#EDEDEE] tracking-[-0.015em] leading-tight m-0 mb-5">
              Loading your resource
              <span className="inline-block w-[1.2ch] text-left">
                {'.'.repeat(dotCount)}
              </span>
            </h2>

            {/* 3 Animated Step Rows */}
            <div className="space-y-3 mb-6">
              {LOADING_STEPS.map((label, idx) => {
                const isDone = loadingStep > idx;
                const isActive = loadingStep === idx;
                return (
                  <div key={label} className="flex items-center gap-3 text-[13.5px]">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        isDone
                          ? 'bg-[#8FBFFF] text-[#0B0B0C] dsrx-check-pop'
                          : isActive
                            ? 'ring-2 ring-[#8FBFFF] bg-transparent'
                            : 'ring-1 ring-[#26262A] bg-transparent'
                      }`}
                    >
                      {isDone ? (
                        <Check size={12} weight="bold" />
                      ) : isActive ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8FBFFF] animate-pulse" />
                      ) : null}
                    </span>
                    <span
                      className={
                        isDone || isActive
                          ? 'text-[#EDEDEE] font-medium'
                          : 'text-[#77777E]'
                      }
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 w-full rounded-full bg-[#1A1A1D] overflow-hidden">
              <div className="h-full rounded-full bg-[#8FBFFF] dsrx-progress" />
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2B — Follower-Gate Modal & Unlocked Check-Pop */}
      {(phase === 'follow' || phase === 'unlocked') && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0C]/80 backdrop-blur-md px-5 dsrx-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Follow to unlock resource"
          onClick={() => {
            if (phase === 'follow') {
              clearAllTimers();
              setPhase('idle');
            }
          }}
        >
          <div
            className="relative w-full max-w-[420px] bg-[#131315] border border-[#26262A] rounded-[24px] p-7 dsrx-loader-in shadow-[0_24px_64px_rgba(0,0,0,0.65)] text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top-Right Close Button */}
            {phase === 'follow' && (
              <button
                type="button"
                onClick={() => {
                  clearAllTimers();
                  setPhase('idle');
                }}
                aria-label="Close"
                className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#77777E] hover:text-[#EDEDEE] hover:bg-[#1A1A1D] bg-transparent border-0 cursor-pointer transition-colors"
              >
                <X size={16} weight="bold" />
              </button>
            )}

            {/* Stacked Overlapping Avatars + Overlapping X / Check Badge */}
            <div className="relative inline-flex items-center justify-center mb-4">
              <div className="flex items-center -space-x-3">
                {GATE_CONFIG.accounts.map((acc) => {
                  const isDone = !!tappedFollows[acc.id];
                  return (
                    <div key={acc.id} className="relative">
                      <img
                        src={acc.avatar}
                        alt={acc.displayName}
                        width={60}
                        height={60}
                        className="w-[60px] h-[60px] rounded-full object-cover ring-[3px] ring-[#131315] border border-[#26262A]"
                      />
                      {isDone && phase === 'follow' && (
                        <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#8FBFFF] text-[#0B0B0C] ring-2 ring-[#131315] flex items-center justify-center dsrx-check-pop">
                          <Check size={11} weight="bold" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <span
                className={`absolute -bottom-1 -right-1 w-7 h-7 rounded-full ring-[3px] ring-[#131315] flex items-center justify-center transition-colors ${
                  phase === 'unlocked'
                    ? 'bg-[#8FBFFF] text-[#0B0B0C] dsrx-check-pop'
                    : 'bg-[#EDEDEE] text-[#0B0B0C]'
                }`}
              >
                {phase === 'unlocked' ? (
                  <Check size={14} weight="bold" />
                ) : (
                  <XMarkIcon className="w-3.5 h-3.5" />
                )}
              </span>
            </div>

            {phase === 'unlocked' ? (
              <div className="py-3 dsrx-check-pop">
                <h2 className="font-serif-editorial text-[36px] font-normal text-[#EDEDEE] tracking-[-0.015em] leading-tight m-0">
                  Unlocked
                </h2>
                <p className="text-[14px] text-[#9B9BA1] mt-2 mb-0">
                  Opening all {VAULT_COUNTS.total} curated sites...
                </p>
              </div>
            ) : (
              <>
                <h2 className="font-serif-editorial text-[34px] font-normal text-[#EDEDEE] tracking-[-0.015em] leading-[1.06] m-0">
                  This resource is
                  <br />
                  reserved <span className="italic text-[#9B9BA1]">for followers</span>
                </h2>

                <p className="text-[13.5px] text-[#9B9BA1] leading-relaxed mt-3 mb-6">
                  Make sure you follow{' '}
                  <strong className="text-[#EDEDEE] font-semibold">@Forhanvv</strong> and{' '}
                  <strong className="text-[#EDEDEE] font-semibold">@itsawful911</strong> to open
                  the <strong className="text-[#EDEDEE] font-semibold">364-site Bookmark Vault</strong>.
                </p>

                {/* Numbered Follow Buttons + 3s Lock-Fill Confirm Button */}
                <div className="space-y-2.5 text-left">
                  {GATE_CONFIG.accounts.map((acc, idx) => {
                    const stepNum = idx + 1;
                    const tapped = !!tappedFollows[acc.id];
                    const isCurrent = activeStepNumber === stepNum;
                    return (
                      <div key={acc.id} className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full font-mono-tech text-[11px] font-semibold flex items-center justify-center shrink-0 transition-colors ${
                            isCurrent
                              ? 'bg-[#8FBFFF] text-[#0B0B0C]'
                              : 'text-[#9B9BA1] ring-1 ring-[#26262A]'
                          }`}
                        >
                          {stepNum}
                        </span>

                        <a
                          href={acc.intentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleFollowTap(acc)}
                          className={`flex-1 h-12 rounded-[14px] px-4 flex items-center justify-center gap-2 text-[14px] font-semibold no-underline transition-all ${
                            tapped
                              ? 'bg-[#1A1A1D] border border-[#3A3A40] text-[#EDEDEE] hover:border-[#8FBFFF]'
                              : 'bg-[#8FBFFF] hover:bg-[#ACD0FF] text-[#0B0B0C]'
                          }`}
                        >
                          {tapped ? (
                            <>
                              <Check size={15} weight="bold" className="text-[#8FBFFF]" />
                              <span>Followed {acc.handle}</span>
                            </>
                          ) : (
                            <>
                              <XMarkIcon className="w-3.5 h-3.5" />
                              <span>Follow {acc.handle}</span>
                            </>
                          )}
                        </a>
                      </div>
                    );
                  })}

                  {/* Step 3: Already followed (with 3s sweeping lockFill & shake) */}
                  <div className="flex items-center gap-3 pt-0.5">
                    <span
                      className={`w-6 h-6 rounded-full font-mono-tech text-[11px] font-semibold flex items-center justify-center shrink-0 transition-colors ${
                        activeStepNumber === 3
                          ? 'bg-[#8FBFFF] text-[#0B0B0C]'
                          : 'text-[#9B9BA1] ring-1 ring-[#26262A]'
                      }`}
                    >
                      3
                    </span>

                    <button
                      type="button"
                      onClick={handleAlreadyFollowed}
                      className={`relative overflow-hidden flex-1 h-12 rounded-[14px] px-4 flex items-center justify-center gap-2 text-[14px] font-semibold transition-all ${
                        shaking ? 'dsrx-shake' : ''
                      } ${
                        confirmState === 'ready'
                          ? 'bg-[#8FBFFF] hover:bg-[#ACD0FF] text-[#0B0B0C] border border-transparent cursor-pointer'
                          : 'bg-[#1A1A1D] border border-[#26262A] text-[#77777E] cursor-not-allowed'
                      }`}
                    >
                      {confirmState === 'filling' && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-[#8FBFFF]/18 dsrx-lock-fill pointer-events-none"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-2">
                        {confirmState === 'ready' ? (
                          <LockKeyOpen size={15} weight="bold" />
                        ) : (
                          <LockKey size={15} weight="bold" />
                        )}
                        <span>
                          {confirmState === 'filling'
                            ? 'Confirming follow...'
                            : 'Already followed'}
                        </span>
                      </span>
                    </button>
                  </div>
                </div>

                {earlyError && (
                  <p className="text-[12.5px] font-medium text-[#FF8F8F] mt-3.5 mb-0">
                    {earlyError}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
