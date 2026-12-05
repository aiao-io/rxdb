/**
 * 外网内容清单（ADESK-US-007、D-04）：桌面会向哪些第三方主机发请求、为什么、会发什么、什么时候发。
 *
 * 纯数据、不依赖 Angular：「关于本机 ▸ External Content」页由它渲染，web 单测拿它去对账 `src/` 里出现的每个外网主机。
 * 清单里的文案是界面文字，和桌面的其余界面一样用英文；主机名与源码里的 URL 逐字相同。
 */

/**
 * 触发方式。同一个主机在几处被用到、触发方式不一样时取最早的那种：`on-open` 先于 `on-action`，
 * 只要有一处不等用户操作就会请求，第三方就可能在用户什么都没做时看到 IP。
 */
export const EXTERNAL_TRIGGERS = {
  /** 打开桌面或打开应用就请求。 */
  'on-open': { label: 'On open', meaning: 'Requested as soon as the desktop or the app opens.' },
  /** 用户做了某个操作之后才请求。 */
  'on-action': {
    label: 'On action',
    meaning: 'Requested only after you do something, such as searching or entering an address.'
  }
} as const;

/** 触发方式的取值：`on-open` 打开就请求，`on-action` 用户操作后才请求。 */
export type ExternalTrigger = keyof typeof EXTERNAL_TRIGGERS;

/** 清单里的一项：桌面会请求的一个第三方主机。 */
export interface ExternalContentEntry {
  /** 第三方主机，不含协议与路径；与源码里 URL 的主机逐字相同，单测据此对账。 */
  readonly host: string;
  /** 它提供什么内容、用在哪里。 */
  readonly purpose: string;
  /** 除 IP 地址与常规请求头之外，请求里还会带出去的数据。 */
  readonly sends: string;
  /** 打开就请求，还是用户操作后才请求。 */
  readonly trigger: ExternalTrigger;
  /** 具体在什么时候请求。 */
  readonly when: string;
  /** 用到它的应用（界面上的名字）。 */
  readonly apps: readonly string[];
}

export const LOOPBACK_GATEWAY_HOST = '127.0.0.1';

/** 对清单里每一项都成立的事实，说明页开头统一写明；第一句是所有请求共有的：第三方至少看到用户的 IP。 */
export const EXTERNAL_CONTENT_NOTICE: readonly string[] = [
  'Every request below lets that host see your IP address and the usual browser details, such as the User-Agent. “Sends” lists only what goes out on top of that.',
  'The requests go straight from your browser to each host. The desktop has no server or account of its own in between.',
  `Remote Coding is separate: it pairs with your local gateway (${LOOPBACK_GATEWAY_HOST}). When you send a request, the gateway sends the prompt and your answers to Claude using the operator’s account. Usage may incur charges.`,
  'If a host can’t be reached, the desktop keeps working: that picture, map or forecast is simply missing.'
];

/**
 * 外网内容清单。新增外网主机要先登记在这里（或在 `LINK_ONLY_HOSTS`），否则 `external-content.spec.ts` 失败。
 * 顺序即页面上的顺序：先是打开桌面就请求的，再是各应用，用户操作后才请求的紧跟在对应应用之后。
 */
export const EXTERNAL_CONTENT: readonly ExternalContentEntry[] = [
  {
    host: 'api.open-meteo.com',
    purpose: 'Current conditions and the seven-day forecast in the Weather widget and the Weather app.',
    sends:
      'The latitude and longitude of the first city in your Weather list (Beijing by default). It is not your device location.',
    trigger: 'on-open',
    when: 'When the desktop opens. The Weather app reuses that reading, and asks again only if the first try failed.',
    apps: ['Desktop', 'Weather']
  },
  {
    host: 'upload.wikimedia.org',
    purpose:
      'Thumbnails for online search results and photos added from Wikimedia Commons, and for Safari’s Wikipedia pages.',
    sends: 'Which picture and what thumbnail width, as part of the address.',
    trigger: 'on-open',
    when: 'When online results or photos added from Commons come into view, or when Safari loads a Wikipedia page.',
    apps: ['Photos', 'Safari']
  },
  {
    host: 'thumb.wikimedia.org',
    purpose: 'The thumbnail service used by Wikimedia Commons search and imported online photos.',
    sends: 'Which picture and what thumbnail width, as part of the address.',
    trigger: 'on-open',
    when: 'When online search results or photos added from Commons come into view.',
    apps: ['Photos']
  },
  {
    host: 'commons.wikimedia.org',
    purpose: 'Searching Wikimedia Commons for pictures to add to the Photos library.',
    sends: 'The words you search for.',
    trigger: 'on-action',
    when: 'When you press Return in the Photos search field, or choose “Search the web”.',
    apps: ['Photos']
  },
  {
    host: 'basemaps.cartocdn.com',
    purpose: 'Map tiles in Maps: CARTO’s Voyager and Dark Matter styles, drawn from OpenStreetMap data.',
    sends: 'The position and style of each tile, image density, the desktop origin and the CARTO key you entered.',
    trigger: 'on-open',
    when: 'After you enter a CARTO key, Maps asks for tiles as you open, pan or zoom the map.',
    apps: ['Maps']
  },
  {
    host: 'nominatim.openstreetmap.org',
    purpose: 'Place search in Maps, through OpenStreetMap’s Nominatim geocoder.',
    sends: 'The search words you submit in Maps when there are no local matches.',
    trigger: 'on-action',
    when: 'When you submit a search that has no local matches.',
    apps: ['Maps']
  },
  {
    host: 'icons.duckduckgo.com',
    purpose: 'Website icons on Safari’s start page, sidebar, tabs and tab overview.',
    sends:
      'The host name of sites that use remote icons, such as en.wikipedia.org.',
    trigger: 'on-open',
    when: 'When Safari shows a site that uses a remote icon, including in favourites, recent sites and open tabs.',
    apps: ['Safari']
  },
  {
    host: 'www.doubao.com',
    purpose: 'Opening Doubao chat in Safari.',
    sends: 'The page address and any information you submit to Doubao.',
    trigger: 'on-action',
    when: 'When you open the Doubao favourite or visit its address in Safari.',
    apps: ['Safari']
  },
  {
    host: 'www.baidu.com',
    purpose: 'Opening Baidu Search in Safari.',
    sends: 'The page address and any information you submit to Baidu.',
    trigger: 'on-action',
    when: 'When you open the Baidu favourite or visit its address in Safari.',
    apps: ['Safari']
  },
  {
    host: 'wenxin.baidu.com',
    purpose: 'Opening Wenxin Assistant in Safari.',
    sends: 'The page address and any information you submit to Wenxin Assistant.',
    trigger: 'on-action',
    when: 'When you open the Wenxin Assistant favourite or visit its address in Safari.',
    apps: ['Safari']
  },
  {
    host: 'en.wikipedia.org',
    purpose:
      'Wikipedia articles in Safari, and the results when you type words instead of a web address in Safari or use “Search the web” in Spotlight.',
    sends: 'The article title, or the words you typed.',
    trigger: 'on-action',
    when: 'When you open a Wikipedia address, or press Return after typing words in Safari.',
    apps: ['Safari', 'Spotlight']
  },
  {
    host: 'www.youtube.com',
    purpose: 'The embedded video player in Safari.',
    sends:
      'The video ID from the YouTube address you enter, and this desktop’s address as the referrer. The player is YouTube’s own page, so YouTube handles everything after that.',
    trigger: 'on-action',
    when: 'When you enter a YouTube watch link in Safari.',
    apps: ['Safari']
  },
  ...[
    ['test-streams.mux.dev', 'Public HLS demo films from Mux.'],
    ['d2zihajmogu5jn.cloudfront.net', 'The public HLS stream of the short film Sintel.'],
    ['media-osa.hls.nhkworld.jp', 'The public NHK WORLD-JAPAN live stream.'],
    ['live.france24.com', 'The public France 24 Español live stream.'],
    ['live-hls-apps-aje-fa.getaj.net', 'The public Al Jazeera English live stream.']
  ].map(([host, purpose]) => ({
    host,
    purpose,
    sends: 'The selected stream playlist and media segment addresses.',
    trigger: 'on-action' as const,
    when: 'When you play an online film or select a live channel in TV.',
    apps: ['TV']
  })),
  {
    host: 's.anyway.red',
    purpose: 'Cover art for Anyway.FM.',
    sends: 'The show artwork address.',
    trigger: 'on-open',
    when: 'When you open Podcasts.',
    apps: ['Podcasts']
  },
  {
    host: 'media.xyzcdn.net',
    purpose: 'Audio for Anyway.FM from its public Xiaoyuzhou show page.',
    sends: 'The selected episode audio address.',
    trigger: 'on-action',
    when: 'When you play an Anyway.FM episode in Podcasts.',
    apps: ['Podcasts']
  },
  {
    host: 'cdn.fireside.fm',
    purpose: 'Cover art and audio for the 声东击西 podcast.',
    sends: 'The show artwork address or the episode audio address after a redirect.',
    trigger: 'on-open',
    when: 'When you open Podcasts for the cover, or play a 声东击西 episode for the audio.',
    apps: ['Podcasts']
  },
  {
    host: 'megaphone-images.spotifycdn.com',
    purpose: 'Cover art for Syntax.',
    sends: 'The show artwork address.',
    trigger: 'on-open',
    when: 'When you open Podcasts.',
    apps: ['Podcasts']
  },
  {
    host: 'www.nasa.gov',
    purpose: 'Cover art and audio for the Gravity Assist podcast.',
    sends: 'The show artwork address or the selected episode audio address.',
    trigger: 'on-open',
    when: 'When Gravity Assist appears in Podcasts, or when you play one of its episodes.',
    apps: ['Podcasts']
  },
  ...[
    ['aphid.fireside.fm', 'Audio requests for the 声东击西 podcast.'],
    ['traffic.megaphone.fm', 'Audio requests for the Syntax podcast.'],
    ['dcs-cached.megaphone.fm', 'Audio for Syntax after the publisher’s redirect.']
  ].map(([host, purpose]) => ({
    host,
    purpose,
    sends: 'The selected episode address and any parameters provided by the audio host.',
    trigger: 'on-action' as const,
    when: 'When you play an episode from that show in Podcasts.',
    apps: ['Podcasts']
  })),
  {
    host: 'vscode.aiao.io',
    purpose: 'Aiao Code, a code editor hosted as a separate site and shown inside its own window.',
    sends:
      'The page request and window state. Aiao Code handles its own account session and exchanges the one-time code after GitHub authorization.',
    trigger: 'on-open',
    when: 'When you open Aiao Code.',
    apps: ['Aiao Code']
  },
  {
    host: 'github.com',
    purpose: 'GitHub account authorization for Aiao Code and the GitHub workbench.',
    sends:
      'The public client ID, requested permissions, the return address and a one-time challenge. You sign in on GitHub; Aiao Code does not store your credentials or access token, while the GitHub workbench keeps its returned token only in encrypted same-origin session storage.',
    trigger: 'on-action',
    when: 'When you choose to sign in with GitHub in Aiao Code or the GitHub workbench.',
    apps: ['Aiao Code', 'GitHub Desktop']
  },
  {
    host: 'huggingface.co',
    purpose: 'Model files and tokenizer data for Local Chat.',
    sends: 'The selected model and file names in the request address. Messages are processed on the device.',
    trigger: 'on-action',
    when: 'When you load an uncached model in Local Chat.',
    apps: ['Local Chat']
  },
  {
    host: 'us.aws.cdn.hf.co',
    purpose: 'Hugging Face model weight downloads for Local Chat.',
    sends: 'The selected model file address supplied by the Hugging Face redirect.',
    trigger: 'on-action',
    when: 'When Hugging Face redirects a model file request.',
    apps: ['Local Chat']
  },
  {
    host: 'raw.githubusercontent.com',
    purpose: 'The compiled WebGPU program for the selected Local Chat model.',
    sends: 'The name of the model program requested.',
    trigger: 'on-action',
    when: 'When you load a model whose compiled program is missing from the cache.',
    apps: ['Local Chat']
  },
  {
    host: 'api.github.com',
    purpose: 'GitHub repository, branch, file and commit API calls for the GitHub workbench.',
    sends:
      'The repository or search terms you request, the selected branch and the encrypted-session token when you are signed in. Public repository reads can be anonymous.',
    trigger: 'on-action',
    when: 'When you search, open, pull or push a repository in the GitHub workbench.',
    apps: ['GitHub Desktop']
  }
];

/**
 * Safari 里由用户输入决定的站点：主机不固定，没法逐个登记，单独写明。
 * 普通网址由 iframe 直接加载，使用独立的临时会话。
 */
export const SAFARI_ENTERED_SITES =
  'Safari loads websites directly in a frame, using a temporary session separate from your existing sign-in. The site receives the page address, including its path and query, and loads its own resources. If the page cannot be embedded or you need your existing sign-in, open its address in a browser tab. Other sites depend on the address you enter in Safari.';

/** 只是链接、不发请求的主机：写在文字里或点击才在新窗口打开，桌面本身从不请求它。 */
export interface LinkOnlyHost {
  /** 主机，不含协议与路径。 */
  readonly host: string;
  /** 为什么它只是链接。 */
  readonly reason: string;
}

/**
 * 「只是链接」名单。出现在源码里、但桌面自己从不请求的外网主机：逐个确认过，点击链接才由浏览器在新标签页打开。
 */
export const LINK_ONLY_HOSTS: readonly LinkOnlyHost[] = [
  { host: 'standardebooks.org', reason: 'Books opens the source edition in a new tab only when you choose its link.' },
  { host: 'anyway.fm', reason: 'Podcasts links to the official Anyway.FM show, RSS feed and episode pages.' },
  { host: 'etw.fm', reason: 'Podcasts links to the 声东击西 show, RSS feed and episode pages.' },
  { host: 'syntax.fm', reason: 'Podcasts links to the Syntax show and episode pages.' },
  { host: 'feed.syntax.fm', reason: 'Podcasts links to the Syntax RSS feed.' },
  { host: 'www.carto.com', reason: 'The Request a CARTO key link in Maps opens CARTO’s Basemaps registration page.' },
  {
    host: 'www.openstreetmap.org',
    reason: 'Maps opens the directions page with the selected destination coordinates when you choose Directions.'
  },
  {
    host: 'demo.f4map.com',
    reason: 'Maps opens a 3D view at the selected coordinates when you choose 3D.'
  },
  {
    host: 'developer.mozilla.org',
    reason:
      'A link in the sample note prasenx.txt. TextEdit makes it clickable; your browser opens it in a new tab only when you click.'
  },
  {
    host: 'vivari.run',
    reason: 'A link in the sample note prasenx.txt, handled the same way.'
  },
  {
    host: 'www.apple.com',
    reason:
      'The “Open apple.com” link on Safari’s built-in Apple page opens in a new tab only when you click. The same host also appears as the DTD identifier in generated .plist files, which is never fetched.'
  },
  {
    host: 'unsplash.com',
    reason:
      'A photographer credit written as plain text in the Photos library. It is not a link and nothing is requested.'
  },
  {
    host: 'docs.github.com',
    reason: 'A GitHub Desktop guide link. The external browser opens it only after you choose the guide.'
  },
  {
    host: 'support.github.com',
    reason: 'A GitHub support link. The external browser opens it only after you choose support.'
  }
];
