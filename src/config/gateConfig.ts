export interface GateAccount {
  id: string;
  displayName: string;
  handle: string;
  url: string;
  avatar: string;
  bio: string;
  verified: boolean;
}

export const GATE_CONFIG = {
  requiredPostUrl: 'https://x.com/Forhanvv/status/2132010250152911198',

  accounts: [
    {
      id: 'account-1',
      displayName: 'awful',
      handle: '@itsawful911',
      url: 'https://x.com/itsawful911',
      avatar: '/awful-avatar.png',
      bio: 'gaming hacks · AI models explorer · Solo Dev',
      verified: true,
    },
    {
      id: 'account-2',
      displayName: 'Forha',
      handle: '@Forhanvv',
      url: 'https://x.com/Forhanvv',
      avatar: '/forhanvv-avatar.jpg',
      bio: 'Follow @Forhanvv on X to unlock',
      verified: true,
    },
  ] as [GateAccount, GateAccount],

  storageKey: 'bookmark_vault_unlocked_v1',
  followStorageKey: 'bookmark_vault_follows_v1',
} as const;

const STATUS_URL_REGEX =
  /^https?:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/[A-Za-z0-9_]{1,30}\/status\/(\d{5,25})(?:\/.*)?(?:\?.*)?$/i;

export function extractPostStatusId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  const match = trimmed.match(STATUS_URL_REGEX);
  return match ? match[1] : null;
}

export interface PostValidationResult {
  valid: boolean;
  reason?: string;
}

export function validatePastedPostUrl(input: string): PostValidationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Paste the X / Twitter post link to continue.' };
  }

  const inputId = extractPostStatusId(trimmed);
  if (!inputId) {
    return {
      valid: false,
      reason: 'Enter a valid post URL (e.g. https://x.com/Forhanvv/status/...).',
    };
  }

  const required = GATE_CONFIG.requiredPostUrl.trim();
  if (required) {
    const requiredId = extractPostStatusId(required);
    if (requiredId && inputId !== requiredId) {
      return {
        valid: false,
        reason: 'That link does not match the required post. Click "Open Post" and paste its URL.',
      };
    }
    if (!requiredId && trimmed.toLowerCase() !== required.toLowerCase()) {
      return {
        valid: false,
        reason: 'That link does not match the required post URL.',
      };
    }
  }

  return { valid: true };
}
