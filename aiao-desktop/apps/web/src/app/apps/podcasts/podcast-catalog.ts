import anywayEpisodes from './anyway-episodes.json';

export interface PodcastEpisode {
  readonly id: string;
  readonly title: string;
  readonly published: string;
  readonly seconds: number;
  readonly audio?: string;
  readonly site: string;
}

export interface PodcastShow {
  readonly id: string;
  readonly title: string;
  readonly publisher: string;
  readonly category: string;
  readonly artwork: string;
  readonly site: string;
  readonly feed: string;
  readonly episodes: readonly PodcastEpisode[];
}

export interface PodcastEntry {
  readonly show: PodcastShow;
  readonly episode: PodcastEpisode;
}

const eastToWest = {
  id: 'east-to-west',
  title: '声东击西',
  publisher: '声动活泼',
  category: 'podcasts.society',
  artwork:
    'https://cdn.fireside.fm/file/fireside-images-2024/podcasts/images/8/8dd8a56f-9636-415a-8c00-f9ca6778e511/cover.jpg?v=4',
  site: 'https://etw.fm',
  feed: 'https://etw.fm/rss',
  episodes: [
    {
      id: 'etw-412',
      title: '#412 沈从乐：十年间城市的变身和未来丨十周年特别节目',
      published: '2026-12-03',
      seconds: 4155,
      audio:
        'https://aphid.fireside.fm/d/1437767933/8dd8a56f-9636-415a-8c00-f9ca6778e511/4b4237a9-3ed6-49b1-b00b-54bc6cd2176c.mp3',
      site: 'https://etw.fm/2233'
    },
    {
      id: 'etw-411',
      title: '#411 钟淑如：生死存亡的菜市场，和我们与食物的关系丨十周年特别节目',
      published: '2026-11-26',
      seconds: 4613,
      audio:
        'https://aphid.fireside.fm/d/1437767933/8dd8a56f-9636-415a-8c00-f9ca6778e511/486d1fea-dd57-4ff1-8de9-cfea1f9de16a.mp3',
      site: 'https://etw.fm/2232'
    }
  ]
} as const satisfies PodcastShow;

const anyway = {
  id: 'anyway-fm',
  title: 'Anyway.FM 设计杂谈',
  publisher: 'JJ Ying & Leon Gao',
  category: 'podcasts.design',
  artwork: 'https://s.anyway.red/images/cover-new.png',
  site: 'https://anyway.fm/',
  feed: 'https://anyway.fm/rss.xml',
  episodes: [anywayEpisodes.featured, ...anywayEpisodes.archive]
} satisfies PodcastShow;

/** 来自节目方公开 RSS 的目录。 */
export const PODCASTS: readonly PodcastShow[] = [
  anyway,
  eastToWest,
  {
    id: 'syntax',
    title: 'Syntax',
    publisher: 'Wes Bos & Scott Tolinski',
    category: 'podcasts.technology',
    artwork:
      'https://megaphone-images.spotifycdn.com/podcasts/5197fe5a-42f7-11f0-affd-87d9985a1760/image/c86a54acd72683732c4773e25bf0ae14.png?fit=crop&max-w=480&max-h=480&auto=format,compress',
    site: 'https://syntax.fm',
    feed: 'https://feed.syntax.fm/',
    episodes: [
      {
        id: 'syntax-1060',
        title: '1060: You Can Build Literally Anything (Alchemy)',
        published: '2026-12-02',
        seconds: 3367,
        audio: 'https://traffic.megaphone.fm/FSI1013143483.mp3',
        site: 'https://syntax.fm/1060'
      },
      {
        id: 'syntax-1059',
        title: '1059: Google Cooked with Neon',
        published: '2026-11-30',
        seconds: 5297,
        audio: 'https://traffic.megaphone.fm/FSI8957868547.mp3',
        site: 'https://syntax.fm/1059'
      }
    ]
  },
  {
    id: 'gravity-assist',
    title: 'Gravity Assist',
    publisher: 'NASA',
    category: 'podcasts.science',
    artwork: 'https://www.nasa.gov/wp-content/uploads/2021/04/newgravityassist.png',
    site: 'https://www.nasa.gov/podcasts/gravity-assist/',
    feed: 'https://www.nasa.gov/rss/dyn/Gravity-Assist.rss',
    episodes: [
      {
        id: 'gravity-webb',
        title: 'Season 5, Episode 31: Meet a Webb Scientist Who Looks Back in Time',
        published: '2022-07-29',
        seconds: 1678,
        audio: 'https://www.nasa.gov/wp-content/uploads/2023/07/gajohnmatherfinal.mp3',
        site: 'https://www.nasa.gov/podcasts/gravity-assist/gravity-assist-meet-a-webb-scientist-who-looks-back-in-time/'
      },
      {
        id: 'gravity-diamonds',
        title: 'Gravity Assist: It’s Raining Diamonds on These Planets',
        published: '2022-07-01',
        seconds: 1302,
        audio: 'https://www.nasa.gov/wp-content/uploads/2023/05/ganrowefinal.mp3',
        site: 'https://www.nasa.gov/podcasts/gravity-assist/gravity-assist-its-raining-diamonds-on-these-planets/'
      }
    ]
  }
];

export const FEATURED_EPISODE = { show: anyway, episode: anywayEpisodes.featured } satisfies PodcastEntry;

export const PODCAST_EPISODES: readonly PodcastEntry[] = PODCASTS.flatMap(show =>
  show.episodes.map(episode => ({ show, episode }))
);

export function searchPodcasts(query: string): readonly PodcastEntry[] {
  const term = query.trim().toLocaleLowerCase();
  return PODCAST_EPISODES.filter(({ show, episode }) =>
    `${show.title} ${show.publisher} ${episode.title}`.toLocaleLowerCase().includes(term)
  );
}
