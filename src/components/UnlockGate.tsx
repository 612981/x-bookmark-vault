import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Books,
  CheckCircle,
  LinkSimple,
  LockKey,
  LockKeyOpen,
  SealCheck,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  GATE_CONFIG,
  validatePastedPostUrl,
  type GateAccount,
} from '../config/gateConfig';
import { ALL_DROPS, TOPICS, VAULT_COUNTS } from '../data/vaultIndex';
import { SakugaButton } from './SakugaButton';

interface UnlockGateProps {
  onUnlock: () => void;
}

export function UnlockGate({ onUnlock }: UnlockGateProps) {
  const [followed, setFollowed] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(GATE_CONFIG.followStorageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [doneSignals, setDoneSignals] = useState<Record<string, number>>({});
  const [postUrl, setPostUrl] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(GATE_CONFIG.followStorageKey, JSON.stringify(followed));
    } catch {
      // ignore storage errors
    }
  }, [followed]);

  const topicSummaries = useMemo(
    () =>
      TOPICS.map((t) => ({
        id: t.id,
        label: t.shortLabel,
        nsfw: !!t.nsfw,
        count: ALL_DROPS.filter((d) => d.topic === t.id).length,
      })),
    []
  );

  const acc1 = GATE_CONFIG.accounts[0];
  const acc2 = GATE_CONFIG.accounts[1];
  const follow1Done = !!followed[acc1.id];
  const follow2Done = !!followed[acc2.id];
  const postCheck = validatePastedPostUrl(postUrl);

  const completedSteps =
    (follow1Done ? 1 : 0) + (follow2Done ? 1 : 0) + (postCheck.valid ? 1 : 0);
  const readyToUnlock = completedSteps === 3;

  const handleFollowClick = (account: GateAccount) => {
    if (followed[account.id] || verifyingId === account.id) return;
    setVerifyingId(account.id);
    window.setTimeout(() => {
      setFollowed((prev) => ({ ...prev, [account.id]: true }));
      setVerifyingId((curr) => (curr === account.id ? null : curr));
      setDoneSignals((prev) => ({ ...prev, [account.id]: (prev[account.id] || 0) + 1 }));
    }, 1200);
  };

  const handleUnlockClick = () => {
    if (!readyToUnlock) {
      setTouched(true);
      return;
    }
    window.setTimeout(() => {
      onUnlock();
    }, 480);
  };

  return (
    <section className="max-w-[1300px] mx-auto px-4 sm:px-7 pt-9 sm:pt-12 lg:pt-14 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT COLUMN: Editorial Headline + Locked Vault Manifest */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#CBD5E1] shadow-[0_2px_8px_rgba(11,13,17,0.04)]">
            <LockKey size={13} weight="bold" className="text-[#1A56DB]" />
            <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.07em] text-[#0B0D11]">
              Members-Only Bookmark Index · {VAULT_COUNTS.total} Sites
            </span>
          </div>

          <div>
            <h1 className="font-display text-[42px] sm:text-[52px] lg:text-[56px] font-bold tracking-[-0.04em] leading-[0.98] text-[#0B0D11] m-0">
              Every Viral Site
              <br />X Bookmarked
            </h1>
            <p className="text-[16px] font-medium leading-[1.6] text-[#475569] max-w-[46ch] mt-4 mb-0">
              {VAULT_COUNTS.total} researched AI engines, UI motion kits, free 4K streaming hubs,
              privacy weapons, and an opt-in 18+ vault — unlock instant access with ⌘K search.
            </p>
          </div>

          {/* 3-Metric Editorial Telemetry Bar */}
          <div className="grid grid-cols-3 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[12px] overflow-hidden divide-x divide-[#E2E7F0] shadow-[0_2px_10px_rgba(11,13,17,0.04)]">
            <div className="px-4 py-3.5">
              <div className="font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.03em] leading-none text-[#0B0D11]">
                {VAULT_COUNTS.total}
              </div>
              <div className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mt-1.5">
                Curated Sites
              </div>
            </div>
            <div className="px-4 py-3.5">
              <div className="font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.03em] leading-none text-[#1A56DB]">
                {VAULT_COUNTS.topics}
              </div>
              <div className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mt-1.5">
                Topics
              </div>
            </div>
            <div className="px-4 py-3.5 bg-[#FEF2F2]/65">
              <div className="font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.03em] leading-none text-[#DC2626]">
                {VAULT_COUNTS.nsfw}
              </div>
              <div className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#991B1B] mt-1.5">
                18+ Opt-In
              </div>
            </div>
          </div>

          {/* Locked Vault Topic Manifest */}
          <div className="bg-[#FFFFFF] border border-[#CBD5E1] rounded-[16px] p-4 sm:p-5 shadow-[0_6px_22px_rgba(11,13,17,0.04)]">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#EEF1F6]">
              <div className="flex items-center gap-2">
                <Books size={16} weight="bold" className="text-[#1A56DB]" />
                <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.08em] text-[#0B0D11]">
                  Locked Vault Manifest
                </span>
              </div>
              <span className="font-mono-tech text-[10.5px] font-semibold uppercase text-[#64748B]">
                URLs Redacted
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {topicSummaries.map((topic) => (
                <div
                  key={topic.id}
                  className={`flex items-center justify-between px-3 py-2 rounded-[9px] border ${
                    topic.nsfw
                      ? 'bg-[#FEF2F2]/75 border-[#FECACA]'
                      : 'bg-[#F7F8FA] border-[#E2E7F0]'
                  }`}
                >
                  <span
                    className={`text-[12.5px] font-semibold truncate pr-2 ${
                      topic.nsfw ? 'text-[#991B1B]' : 'text-[#0B0D11]'
                    }`}
                  >
                    {topic.label}
                  </span>
                  <span
                    className={`font-mono-tech text-[11px] font-bold shrink-0 ${
                      topic.nsfw ? 'text-[#DC2626]' : 'text-[#1A56DB]'
                    }`}
                  >
                    {topic.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: 3-Step Unlock Gate Card */}
        <div className="lg:col-span-6">
          <div className="bg-[#FFFFFF] border-2 border-[#0B0D11] rounded-[18px] p-5 sm:p-7 shadow-[6px_7px_0_#0B0D11]">
            {/* Gate Header + Progress Pill */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-[23px] sm:text-[26px] font-bold tracking-[-0.03em] leading-tight text-[#0B0D11] m-0">
                  Complete 3 Steps to Unlock
                </h2>
                <p className="text-[13.5px] font-medium text-[#475569] mt-1 mb-0">
                  Follow both accounts and paste the X post link to open all {VAULT_COUNTS.total}{' '}
                  curated sites.
                </p>
              </div>
              <span
                className={`font-mono-tech text-[12px] font-bold px-3 py-1 rounded-full border shrink-0 ${
                  readyToUnlock
                    ? 'bg-[#EFF6FF] text-[#1A56DB] border-[#1A56DB]'
                    : 'bg-[#F7F8FA] text-[#475569] border-[#CBD5E1]'
                }`}
              >
                {completedSteps} / 3
              </span>
            </div>

            {/* 3-Segment Progress Bar */}
            <div className="grid grid-cols-3 gap-2 mb-6" aria-hidden="true">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`h-2 rounded-full transition-colors duration-300 ${
                    completedSteps >= step ? 'bg-[#1A56DB]' : 'bg-[#E2E7F0]'
                  }`}
                />
              ))}
            </div>

            {/* Steps Stack */}
            <div className="space-y-3.5">
              {GATE_CONFIG.accounts.map((account, idx) => {
                const isDone = !!followed[account.id];
                const isVerifying = verifyingId === account.id;
                return (
                  <div
                    key={account.id}
                    className={`rounded-[13px] border p-4 transition-colors ${
                      isDone
                        ? 'bg-[#EFF6FF]/70 border-[#93C5FD]'
                        : 'bg-[#F7F8FA] border-[#E2E7F0]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono-tech text-[11px] font-bold w-6 h-6 rounded-[7px] flex items-center justify-center shrink-0 ${
                            isDone
                              ? 'bg-[#1A56DB] text-[#FFFFFF]'
                              : 'bg-[#FFFFFF] text-[#475569] border border-[#CBD5E1]'
                          }`}
                        >
                          {idx + 1}
                        </span>

                        <img
                          src={account.avatar}
                          alt={account.displayName}
                          width={42}
                          height={42}
                          className="w-[42px] h-[42px] rounded-full object-cover border border-[#CBD5E1] shrink-0"
                        />

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-[15.5px] font-bold text-[#0B0D11] truncate">
                              {account.displayName}
                            </span>
                            {account.verified && (
                              <SealCheck
                                size={15}
                                weight="fill"
                                className="text-[#1A56DB] shrink-0"
                                aria-label="Verified"
                              />
                            )}
                          </div>
                          <div className="font-mono-tech text-[12px] font-medium text-[#64748B] truncate">
                            {account.handle}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0">
                        <SakugaButton
                          variant="compact"
                          href={account.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          isActive={isDone}
                          doneSignal={doneSignals[account.id] || 0}
                          onClick={() => handleFollowClick(account)}
                          ariaLabel={`Follow ${account.handle} on X`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {isDone ? (
                              <>
                                <CheckCircle size={14} weight="fill" />
                                <span>Followed</span>
                              </>
                            ) : isVerifying ? (
                              <span>Verifying...</span>
                            ) : (
                              <>
                                <span>Follow</span>
                                <ArrowUpRight size={13} weight="bold" />
                              </>
                            )}
                          </span>
                        </SakugaButton>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* STEP 3: Open & Paste Required X Post Link */}
              <div
                className={`rounded-[13px] border p-4 transition-colors ${
                  postCheck.valid
                    ? 'bg-[#EFF6FF]/70 border-[#93C5FD]'
                    : 'bg-[#F7F8FA] border-[#E2E7F0]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
                  <label
                    htmlFor="gate-post-link"
                    className="flex items-center gap-2.5 cursor-pointer"
                  >
                    <span
                      className={`font-mono-tech text-[11px] font-bold w-6 h-6 rounded-[7px] flex items-center justify-center shrink-0 ${
                        postCheck.valid
                          ? 'bg-[#1A56DB] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] text-[#475569] border border-[#CBD5E1]'
                      }`}
                    >
                      3
                    </span>
                    <span className="font-display text-[15.5px] font-bold text-[#0B0D11]">
                      Paste the X Post Link
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    {postCheck.valid && (
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold text-[#1A56DB]">
                        <CheckCircle size={14} weight="fill" />
                        <span>Verified</span>
                      </span>
                    )}
                    <SakugaButton
                      variant="compact"
                      href={GATE_CONFIG.requiredPostUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      isActive={!postCheck.valid}
                      ariaLabel="Open the required X post to copy its link"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <span>Open Post</span>
                        <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
                      </span>
                    </SakugaButton>
                  </div>
                </div>

                <div className="relative flex items-center">
                  <LinkSimple
                    size={16}
                    weight="bold"
                    className="absolute left-3.5 text-[#64748B] pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="gate-post-link"
                    type="url"
                    value={postUrl}
                    onChange={(e) => {
                      setPostUrl(e.target.value);
                      if (!touched) setTouched(true);
                    }}
                    onBlur={() => setTouched(true)}
                    placeholder="https://x.com/Forhanvv/status/..."
                    className="w-full bg-[#FFFFFF] border border-[#CBD5E1] rounded-[9px] pl-10 pr-4 py-2.5 font-mono-tech text-[13px] text-[#0B0D11] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1A56DB] transition-colors"
                  />
                </div>

                {touched && !postCheck.valid && postCheck.reason ? (
                  <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#DC2626] mt-2 mb-0">
                    <WarningCircle size={14} weight="bold" className="shrink-0" />
                    <span>{postCheck.reason}</span>
                  </p>
                ) : (
                  <p className="text-[12px] font-medium text-[#64748B] mt-2 mb-0">
                    Click &ldquo;Open Post&rdquo; above, copy the link, and paste it here to unlock.
                  </p>
                )}
              </div>
            </div>

            {/* UNLOCK CTA */}
            <div className="mt-6">
              <SakugaButton
                variant="primary"
                fullWidth
                disabled={!readyToUnlock}
                onClick={handleUnlockClick}
                ariaLabel={`Unlock all ${VAULT_COUNTS.total} curated sites`}
              >
                <span className="inline-flex items-center gap-2">
                  {readyToUnlock ? (
                    <LockKeyOpen size={17} weight="bold" />
                  ) : (
                    <LockKey size={17} weight="bold" />
                  )}
                  <span>
                    {readyToUnlock
                      ? `Unlock All ${VAULT_COUNTS.total} Sites`
                      : `Complete ${3 - completedSteps} More Step${3 - completedSteps === 1 ? '' : 's'} to Unlock`}
                  </span>
                </span>
              </SakugaButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
