import type { DESKTOP_MESSAGES_EN } from '../i18n/messages-en';

export type ExternalContentLocale = 'en' | 'zh';
type LocalizedText = Readonly<Record<ExternalContentLocale, string>>;

export const EXTERNAL_TRIGGERS = {
  'on-open': {
    label: { en: 'On open', zh: '打开时请求' },
    meaning: {
      en: 'Can be requested when the desktop or app opens, or when content comes into view.',
      zh: '打开桌面或应用，或相关内容出现在屏幕上时，就可能发出请求。'
    }
  },
  'on-action': {
    label: { en: 'On action', zh: '操作后请求' },
    meaning: {
      en: 'Requested after an action such as submitting a search, opening a website or playing a stream.',
      zh: '提交搜索、打开网站或播放媒体等操作会触发请求。'
    }
  }
} as const;

export type ExternalTrigger = keyof typeof EXTERNAL_TRIGGERS;

/** 外网主机的用途、发送内容和请求时机。应用名称引用桌面目录。 */
export interface ExternalContentEntry {
  readonly host: string;
  readonly purpose: LocalizedText;
  readonly sends: LocalizedText;
  readonly trigger: ExternalTrigger;
  readonly when: LocalizedText;
  readonly apps: readonly (keyof typeof DESKTOP_MESSAGES_EN)[];
}

export const LOOPBACK_GATEWAY_HOST = '127.0.0.1';

export const EXTERNAL_CONTENT_NOTICE: readonly LocalizedText[] = [
  {
    en: 'When the desktop contacts a service below, that service sees your IP address and standard request headers. Each entry describes the additional data it receives.',
    zh: '桌面连接下列服务时，对方可看到你的 IP 地址和常规请求头。各条目列出额外发送的数据。'
  },
  {
    en: `Remote Coding connects to your local gateway (${LOOPBACK_GATEWAY_HOST}). When you submit a request, the gateway sends your prompt and replies to Claude using the operator’s account. Usage may incur charges.`,
    zh: `远程编码连接到本机网关（${LOOPBACK_GATEWAY_HOST}）。提交请求时，网关用操作者的账户把你的提示词和回复发送给 Claude，使用时可能产生费用。`
  },
  {
    en: 'If a service is unavailable, its online content may be missing. You can continue to use local content.',
    zh: '服务不可用时，相关在线内容可能暂时无法显示。本地内容仍可使用。'
  }
];

/** 新增外网主机时在此处或 LINK_ONLY_HOSTS 登记。触发方式记录该主机最早可能收到请求的时机。 */
export const EXTERNAL_CONTENT: readonly ExternalContentEntry[] = [
  {
    host: 'api.open-meteo.com',
    purpose: {
      en: 'Current conditions, hourly forecasts and a seven-day outlook in the Weather widget and app.',
      zh: '为天气小组件和天气应用提供当前天气、逐小时预报和七日预报。'
    },
    sends: {
      en: 'The latitude and longitude of the first city in your Weather list, the temperature unit and the requested forecast fields.',
      zh: '天气列表中首个城市的经纬度、温度单位和需要查询的预报项目。'
    },
    trigger: 'on-open',
    when: {
      en: 'When the Weather widget or app opens and needs a reading, when the city or unit changes, or when you refresh or retry in Weather.',
      zh: '天气小组件或天气应用打开并需要读数时，切换城市或温度单位时，以及在天气应用中刷新或重试时。'
    },
    apps: ['shell.menu.desktop', 'apps.weather.name']
  },
  {
    host: 'upload.wikimedia.org',
    purpose: {
      en: 'Images from Wikimedia Commons in Photos and images from Wikipedia pages in Safari.',
      zh: '为照片应用提供维基共享资源图片，为 Safari 提供维基百科页面图片。'
    },
    sends: {
      en: 'The image address, which can include the requested thumbnail width.',
      zh: '图片地址，其中可能包含所需的缩略图宽度。'
    },
    trigger: 'on-open',
    when: {
      en: 'When a Commons search result or imported photo is displayed, or when a Wikipedia page displays an image.',
      zh: '显示在线搜索结果、从维基共享资源加入图库的照片或维基百科页面图片时。'
    },
    apps: ['apps.photos.name', 'apps.safari.name']
  },
  {
    host: 'thumb.wikimedia.org',
    purpose: { en: 'Thumbnails of Wikimedia Commons images in Photos.', zh: '照片应用中的维基共享资源缩略图。' },
    sends: { en: 'The image address and thumbnail width.', zh: '图片地址和缩略图宽度。' },
    trigger: 'on-open',
    when: {
      en: 'When Photos displays search results or photos that use these thumbnails.',
      zh: '照片应用显示使用这些缩略图的搜索结果或图库照片时。'
    },
    apps: ['apps.photos.name']
  },
  {
    host: 'commons.wikimedia.org',
    purpose: { en: 'Online photo search on Wikimedia Commons.', zh: '在维基共享资源上搜索照片。' },
    sends: { en: 'Your submitted search terms.', zh: '你提交的搜索词。' },
    trigger: 'on-action',
    when: {
      en: 'When you press Return in the Photos search field or choose to search online.',
      zh: '在照片应用的搜索栏按回车，或选择在线搜索时。'
    },
    apps: ['apps.photos.name']
  },
  {
    host: 'basemaps.cartocdn.com',
    purpose: {
      en: 'Map tiles in CARTO’s Voyager and Dark Matter styles, based on OpenStreetMap data.',
      zh: 'CARTO 的 Voyager 和 Dark Matter 地图瓦片，使用 OpenStreetMap 数据。'
    },
    sends: {
      en: 'Tile coordinates and zoom level, map style, image scale, the desktop origin and your CARTO key.',
      zh: '瓦片坐标、地图缩放级别和样式、图像倍率、桌面站点的来源，以及你设置的 CARTO 密钥。'
    },
    trigger: 'on-open',
    when: {
      en: 'With a CARTO key configured, Maps loads tiles when it opens or when you move, zoom or retry loading the map.',
      zh: '配置 CARTO 密钥后，打开地图、移动或缩放视图以及重试加载时会请求瓦片。'
    },
    apps: ['apps.maps.name']
  },
  {
    host: 'nominatim.openstreetmap.org',
    purpose: {
      en: 'Online place search through OpenStreetMap’s Nominatim service.',
      zh: '通过 OpenStreetMap 的 Nominatim 服务在线查询地点。'
    },
    sends: { en: 'The search words you submit in Maps.', zh: '你在地图中提交的搜索词。' },
    trigger: 'on-action',
    when: { en: 'When you submit a search with no local matches.', zh: '提交搜索且本地地点没有匹配结果时。' },
    apps: ['apps.maps.name']
  },
  {
    host: 'icons.duckduckgo.com',
    purpose: {
      en: 'Website icons in Safari. The bundled favourites for Doubao, Baidu and Wenxin Assistant use local icons.',
      zh: '为 Safari 提供网站图标。内置收藏里的豆包、百度和文心助手使用随桌面发布的图标。'
    },
    sends: { en: 'The hostname of the site whose icon is requested.', zh: '需要获取图标的网站主机名。' },
    trigger: 'on-open',
    when: { en: 'When Safari displays a site that uses an online icon.', zh: 'Safari 显示使用在线图标的网站时。' },
    apps: ['apps.safari.name']
  },
  ...[
    ['www.doubao.com', 'Doubao', '豆包'],
    ['www.baidu.com', 'Baidu', '百度'],
    ['wenxin.baidu.com', 'Wenxin Assistant', '文心助手']
  ].map(([host, en, zh]) => ({
    host,
    purpose: { en: `${en} as a built-in Safari favourite.`, zh: `Safari 内置收藏中的${zh}。` },
    sends: {
      en: `The page address and any information you submit to ${en} on its site.`,
      zh: `页面地址，以及你在${zh}网站上提交的信息。`
    },
    trigger: 'on-action' as const,
    when: {
      en: `When you open the ${en} favourite or navigate to its site in Safari.`,
      zh: `打开${zh}收藏或在 Safari 中访问该站点时。`
    },
    apps: ['apps.safari.name'] as const
  })),
  {
    host: 'en.wikipedia.org',
    purpose: { en: 'Wikipedia articles and search results in Safari.', zh: '为 Safari 提供维基百科条目和搜索结果。' },
    sends: { en: 'The article title or the submitted search terms.', zh: '条目标题或提交的搜索词。' },
    trigger: 'on-action',
    when: {
      en: 'When you open a Wikipedia article, search from Safari’s address bar or choose the web search in Spotlight.',
      zh: '打开维基百科条目、在 Safari 地址栏提交搜索，或在聚焦中选择网页搜索时。'
    },
    apps: ['apps.safari.name', 'shell.overlay.spotlight']
  },
  {
    host: 'www.youtube.com',
    purpose: { en: 'YouTube’s embedded video player in Safari.', zh: 'Safari 中的 YouTube 内嵌播放器。' },
    sends: {
      en: 'The video ID and the desktop origin. YouTube serves the player and its own resources.',
      zh: '视频 ID 和桌面站点的来源。播放器及其资源由 YouTube 提供。'
    },
    trigger: 'on-action',
    when: { en: 'When you open a YouTube watch link in Safari.', zh: '在 Safari 中打开 YouTube 视频链接时。' },
    apps: ['apps.safari.name']
  },
  ...[
    ['test-streams.mux.dev', 'Public HLS demo films from Mux.', 'Mux 提供的公开 HLS 演示影片。'],
    [
      'd2zihajmogu5jn.cloudfront.net',
      'The public HLS stream of the short film Sintel.',
      '短片《Sintel》的公开 HLS 视频流。'
    ],
    ['media-osa.hls.nhkworld.jp', 'The public NHK WORLD-JAPAN live stream.', 'NHK WORLD-JAPAN 的公开直播。'],
    ['live.france24.com', 'The public France 24 Español live stream.', 'France 24 西语频道的公开直播。'],
    ['live-hls-apps-aje-fa.getaj.net', 'The public Al Jazeera English live stream.', '半岛电视台英语频道的公开直播。']
  ].map(([host, en, zh]) => ({
    host,
    purpose: { en, zh },
    sends: { en: 'The selected playlist and media segment addresses.', zh: '所选视频的播放列表和媒体分段地址。' },
    trigger: 'on-action' as const,
    when: {
      en: 'When you play an online film or select a live channel in TV.',
      zh: '在 TV 中播放在线影片或选择直播频道时。'
    },
    apps: ['apps.tv.name'] as const
  })),
  {
    host: 's.anyway.red',
    purpose: { en: 'Cover art for Anyway.FM.', zh: 'Anyway.FM 的节目封面。' },
    sends: { en: 'The show artwork address.', zh: '节目封面地址。' },
    trigger: 'on-open',
    when: { en: 'When Podcasts displays Anyway.FM’s cover.', zh: '播客应用显示 Anyway.FM 的封面时。' },
    apps: ['apps.podcasts.name']
  },
  {
    host: 'media.xyzcdn.net',
    purpose: { en: 'Audio for Anyway.FM from Xiaoyuzhou.', zh: '小宇宙提供的 Anyway.FM 节目音频。' },
    sends: { en: 'The selected episode’s audio address.', zh: '所选单集的音频地址。' },
    trigger: 'on-action',
    when: { en: 'When you play an Anyway.FM episode in Podcasts.', zh: '在播客应用中播放 Anyway.FM 的单集时。' },
    apps: ['apps.podcasts.name']
  },
  {
    host: 'cdn.fireside.fm',
    purpose: { en: 'Cover art and audio for the 声东击西 podcast.', zh: '《声东击西》播客的封面和音频。' },
    sends: {
      en: 'The artwork address or the episode audio address after a redirect.',
      zh: '封面地址或重定向后的单集音频地址。'
    },
    trigger: 'on-open',
    when: {
      en: 'When Podcasts displays the cover or plays an episode of 声东击西.',
      zh: '播客应用显示《声东击西》的封面或播放其单集时。'
    },
    apps: ['apps.podcasts.name']
  },
  {
    host: 'megaphone-images.spotifycdn.com',
    purpose: { en: 'Cover art for Syntax.', zh: 'Syntax 的节目封面。' },
    sends: { en: 'The show artwork address.', zh: '节目封面地址。' },
    trigger: 'on-open',
    when: { en: 'When Podcasts displays the Syntax cover.', zh: '播客应用显示 Syntax 的封面时。' },
    apps: ['apps.podcasts.name']
  },
  {
    host: 'www.nasa.gov',
    purpose: {
      en: 'Cover art and audio for NASA’s Gravity Assist podcast.',
      zh: 'NASA 播客 Gravity Assist 的封面和音频。'
    },
    sends: { en: 'The show artwork or the selected episode audio address.', zh: '节目封面地址或所选单集的音频地址。' },
    trigger: 'on-open',
    when: {
      en: 'When Podcasts displays the cover or plays an episode of Gravity Assist.',
      zh: '播客应用显示 Gravity Assist 的封面或播放其单集时。'
    },
    apps: ['apps.podcasts.name']
  },
  ...[
    ['aphid.fireside.fm', 'Audio requests for the 声东击西 podcast.', '《声东击西》的单集音频请求。'],
    ['traffic.megaphone.fm', 'Audio requests for the Syntax podcast.', 'Syntax 的单集音频请求。'],
    ['dcs-cached.megaphone.fm', 'Audio for Syntax after a publisher redirect.', '节目方重定向后提供的 Syntax 音频。']
  ].map(([host, en, zh]) => ({
    host,
    purpose: { en, zh },
    sends: {
      en: 'The episode address and any parameters supplied by the audio host.',
      zh: '单集音频地址，以及音频服务提供的请求参数。'
    },
    trigger: 'on-action' as const,
    when: { en: 'When you play an episode of the show in Podcasts.', zh: '在播客应用中播放该节目的单集时。' },
    apps: ['apps.podcasts.name'] as const
  })),
  {
    host: 'vscode.aiao.io',
    purpose: {
      en: 'The embedded Aiao Code editor and the GitHub sign-in service shared by both apps.',
      zh: '嵌入桌面窗口的 Aiao Code 编辑器，以及两个应用共用的 GitHub 登录服务。'
    },
    sends: {
      en: 'Opening the editor sends a page request and window state. GitHub sign-in sends the authorization code, verification value and return address used to exchange the code for a token.',
      zh: '打开编辑器会发送页面请求和窗口状态。通过 GitHub 登录时会发送授权码、校验值和回调地址，用于换取访问令牌。'
    },
    trigger: 'on-open',
    when: {
      en: 'When you open Aiao Code or authorize either app with GitHub.',
      zh: '打开 Aiao Code，或在任一应用中进行 GitHub 授权时。'
    },
    apps: ['apps.vscode.name', 'apps.github.name']
  },
  {
    host: 'github.com',
    purpose: {
      en: 'GitHub account authorization for Aiao Code and GitHub Desktop.',
      zh: '为 Aiao Code 和 GitHub Desktop 提供 GitHub 账户授权。'
    },
    sends: {
      en: 'The public client ID, requested permissions, return address and security challenge. You sign in on GitHub. GitHub Desktop keeps the token encrypted in this desktop’s IndexedDB.',
      zh: '公开的客户端 ID、申请的权限、回调地址和安全校验参数。你在 GitHub 网站登录。GitHub Desktop 将令牌加密保存到桌面站点的 IndexedDB。'
    },
    trigger: 'on-action',
    when: { en: 'When you choose to sign in with GitHub.', zh: '选择使用 GitHub 登录时。' },
    apps: ['apps.vscode.name', 'apps.github.name']
  },
  {
    host: 'huggingface.co',
    purpose: { en: 'Model files and tokenizer data for Local Chat.', zh: '为本地聊天提供模型文件和分词器数据。' },
    sends: {
      en: 'The selected model and file names. Local Chat processes your messages on the device.',
      zh: '所选模型和文件名称。本地聊天在设备上处理消息。'
    },
    trigger: 'on-action',
    when: { en: 'When you load a model that needs to be downloaded.', zh: '加载需要下载的模型时。' },
    apps: ['apps.localChat.name']
  },
  {
    host: 'us.aws.cdn.hf.co',
    purpose: {
      en: 'Hugging Face model weight downloads for Local Chat.',
      zh: '下载本地聊天所需的 Hugging Face 模型权重。'
    },
    sends: {
      en: 'The model file address supplied by the Hugging Face redirect.',
      zh: 'Hugging Face 重定向提供的模型文件地址。'
    },
    trigger: 'on-action',
    when: {
      en: 'When Hugging Face redirects a model file request to its download host.',
      zh: 'Hugging Face 将模型文件请求重定向到下载主机时。'
    },
    apps: ['apps.localChat.name']
  },
  {
    host: 'raw.githubusercontent.com',
    purpose: {
      en: 'The compiled WebGPU program for the selected Local Chat model.',
      zh: '为所选本地聊天模型提供已编译的 WebGPU 程序。'
    },
    sends: { en: 'The requested model program’s file address.', zh: '所请求的模型程序文件地址。' },
    trigger: 'on-action',
    when: { en: 'When the selected model needs to download its program.', zh: '所选模型需要下载程序时。' },
    apps: ['apps.localChat.name']
  },
  {
    host: 'api.github.com',
    purpose: {
      en: 'Repository, branch, file and commit operations in GitHub Desktop.',
      zh: '为 GitHub Desktop 提供仓库、分支、文件和提交操作。'
    },
    sends: {
      en: 'Search terms and repository, branch or file identifiers for the requested operation. Signed-in requests include an access token. A push also sends the files and commit details you submit.',
      zh: '操作所需的搜索词及仓库、分支或文件标识。登录后的请求附带访问令牌。推送还会发送你提交的文件和提交信息。'
    },
    trigger: 'on-action',
    when: {
      en: 'When you connect a GitHub account, search, open, pull or push a repository in GitHub Desktop.',
      zh: '在 GitHub Desktop 中连接账户或搜索、打开、拉取、推送仓库时。'
    },
    apps: ['apps.github.name']
  }
];

export const SAFARI_ENTERED_SITES: LocalizedText = {
  en: 'Safari directly loads ordinary websites in an embedded frame and uses a temporary session in browsers that support it. The site receives the page address, including its path and query, and can load its own resources. You can open the address in your browser if you need an existing sign-in or the site blocks embedding.',
  zh: 'Safari 在内嵌窗口中直接加载普通网站，并在支持的浏览器中使用临时会话。网站会收到页面地址，包括路径和查询参数，也可以加载自己的资源。如需使用已有登录状态，或网站限制内嵌，可在浏览器中打开该地址。'
};

export interface LinkOnlyHost {
  readonly host: string;
  readonly reason: LocalizedText;
}

/** 由用户打开的外部链接及文字来源。 */
export const LINK_ONLY_HOSTS: readonly LinkOnlyHost[] = [
  {
    host: 'standardebooks.org',
    reason: {
      en: 'Books links to the Standard Ebooks edition in the reader footer.',
      zh: '图书阅读器底部提供 Standard Ebooks 的版本来源链接。'
    }
  },
  {
    host: 'anyway.fm',
    reason: {
      en: 'The official Anyway.FM show, RSS feed and episode links in Podcasts.',
      zh: '播客应用中 Anyway.FM 的节目主页、RSS 订阅和单集链接。'
    }
  },
  {
    host: 'etw.fm',
    reason: {
      en: 'The official 声东击西 show, RSS feed and episode links in Podcasts.',
      zh: '播客应用中《声东击西》的节目主页、RSS 订阅和单集链接。'
    }
  },
  {
    host: 'syntax.fm',
    reason: {
      en: 'The official Syntax show and episode links in Podcasts.',
      zh: '播客应用中 Syntax 的节目主页和单集链接。'
    }
  },
  {
    host: 'feed.syntax.fm',
    reason: { en: 'The Syntax RSS feed link in Podcasts.', zh: '播客应用中 Syntax 的 RSS 订阅链接。' }
  },
  {
    host: 'www.carto.com',
    reason: {
      en: 'The link in Maps for requesting a CARTO Basemaps key.',
      zh: '地图中申请 CARTO Basemaps 密钥的链接。'
    }
  },
  {
    host: 'www.openstreetmap.org',
    reason: {
      en: 'The Directions link in Maps opens OpenStreetMap with the selected destination coordinates.',
      zh: '在地图中选择「路线」时，浏览器会打开带有所选目的地坐标的 OpenStreetMap 页面。'
    }
  },
  {
    host: 'demo.f4map.com',
    reason: {
      en: 'The 3D link in Maps opens an F4 Map view at the selected coordinates.',
      zh: '在地图中选择「3D」时，浏览器会打开所选坐标的 F4 Map 三维视图。'
    }
  },
  {
    host: 'developer.mozilla.org',
    reason: { en: 'A link in the sample file prasenx.txt in TextEdit.', zh: '文本编辑示例文件 prasenx.txt 中的链接。' }
  },
  {
    host: 'vivari.run',
    reason: { en: 'A link in the sample file prasenx.txt in TextEdit.', zh: '文本编辑示例文件 prasenx.txt 中的链接。' }
  },
  {
    host: 'www.apple.com',
    reason: {
      en: 'The link on Safari’s built-in Apple page. This host also appears as a text identifier in generated .plist files.',
      zh: 'Safari 内置 Apple 页面上的链接。生成的 .plist 文件也用此主机名作为文本标识。'
    }
  },
  {
    host: 'unsplash.com',
    reason: {
      en: 'A plain-text photographer credit in the Photos library.',
      zh: '照片图库里以纯文本显示的摄影师署名。'
    }
  },
  {
    host: 'docs.github.com',
    reason: { en: 'The GitHub documentation link in GitHub Desktop.', zh: 'GitHub Desktop 中的 GitHub 文档链接。' }
  },
  {
    host: 'support.github.com',
    reason: { en: 'The GitHub support link in GitHub Desktop.', zh: 'GitHub Desktop 中的 GitHub 支持链接。' }
  }
];
