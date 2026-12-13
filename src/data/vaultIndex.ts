import { DROPS_PART_1, type RawDropItem, type TopicId } from './dropsPart1';
import { DROPS_PART_2 } from './dropsPart2';
import { DROPS_PART_3 } from './dropsPart3';

export type { TopicId, RawDropItem };

export interface DropItem extends RawDropItem {
  id: string;
  indexCode: string;
  domain: string;
}

export interface TopicMeta {
  id: TopicId;
  label: string;
  shortLabel: string;
  description: string;
  nsfw?: boolean;
}

export const TOPICS: TopicMeta[] = [
  {
    id: 'ai',
    label: 'AI & Uncensored Tools',
    shortLabel: 'AI Tools',
    description: 'Local runners, vibe-coding builders, open-weight LLMs, MCP registries, and benchmarks.',
  },
  {
    id: 'streaming',
    label: 'Free Movies, TV & Anime',
    shortLabel: 'Streaming',
    description: '4K aggregators, anime players, live sports, Smart TV apps, subtitles, and trackers.',
  },
  {
    id: 'design',
    label: 'Design, UI & Motion',
    shortLabel: 'Design',
    description: 'React/Tailwind motion libraries, WebGL shaders, free studio fonts, icons, and 4K stock.',
  },
  {
    id: 'dev',
    label: 'Dev & Free Hosting',
    shortLabel: 'Dev & Cloud',
    description: 'Unlimited static hosting, serverless Postgres/SQLite, self-host PaaS, and CLI helpers.',
  },
  {
    id: 'gaming',
    label: 'Games, Deals & Emulation',
    shortLabel: 'Gaming',
    description: 'Historical price trackers, PC fixes, mods, retro achievements, and 4K emulators.',
  },
  {
    id: 'utilities',
    label: 'No-BS Utilities',
    shortLabel: 'Utilities',
    description: 'Ad-free downloaders, bulk PC installers, PDF editors, local AirDrop, and resume tools.',
  },
  {
    id: 'privacy',
    label: 'Privacy, Adblock & OSINT',
    shortLabel: 'Privacy & OSINT',
    description: 'DNS adblockers, audited VPNs, ToS graders, malware sandboxes, and OSINT toolkits.',
  },
  {
    id: 'learning',
    label: 'Books, Papers & Courses',
    shortLabel: 'Learning',
    description: 'Open libraries, legal paper unlockers, research graphs, MIT/Harvard courses, and STEM.',
  },
  {
    id: 'audio',
    label: 'Music, Radio & Audio',
    shortLabel: 'Audio',
    description: 'Global radio globes, beatmaker crate-diggers, AI stem splitters, and focus soundscapes.',
  },
  {
    id: 'money',
    label: 'Money, Markets & SaaS',
    shortLabel: 'Money & SaaS',
    description: 'Verified tech salaries, MRR leaderboards, trend radars, stock heatmaps, and open macro data.',
  },
  {
    id: 'gems',
    label: 'Internet Rabbit-Holes',
    shortLabel: 'Web Gems',
    description: 'Interactive playgrounds, live flight/wind maps, time-travel street maps, and daily games.',
  },
  {
    id: 'adult',
    label: 'Adult / 18+ Vault',
    shortLabel: '18+ Adult',
    description: 'Opt-in NSFW directory covering 4K tubes, hentai, boorus, uncensored AI, and adult games.',
    nsfw: true,
  },
];

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

// Merge all parts cleanly and sort within topic order so #001..#364 are grouped cleanly by topic
const MERGED_RAW: RawDropItem[] = [];
for (const topic of TOPICS) {
  for (const item of [...DROPS_PART_1, ...DROPS_PART_2, ...DROPS_PART_3]) {
    if (item.topic === topic.id) MERGED_RAW.push(item);
  }
}

export const ALL_DROPS: DropItem[] = MERGED_RAW.map((item, i) => ({
  ...item,
  id: `drop-${i + 1}`,
  indexCode: String(i + 1).padStart(3, '0'),
  domain: getDomain(item.url),
}));

export const TOPIC_MAP: Record<TopicId, TopicMeta> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t])
) as Record<TopicId, TopicMeta>;

export const VAULT_COUNTS = {
  total: ALL_DROPS.length,
  sfw: ALL_DROPS.filter((d) => !d.nsfw).length,
  nsfw: ALL_DROPS.filter((d) => d.nsfw).length,
  featured: ALL_DROPS.filter((d) => d.featured).length,
  topics: TOPICS.length,
};

export const CREDIT_PROFILES = [
  {
    displayName: 'awful',
    handle: '@itsawful911',
    url: 'https://x.com/itsawful911',
    avatar: '/awful-avatar.png',
  },
  {
    displayName: 'Forha',
    handle: '@Forhanvv',
    url: 'https://x.com/Forhanvv',
    avatar: '/forhanvv-avatar.jpg',
  },
] as const;
