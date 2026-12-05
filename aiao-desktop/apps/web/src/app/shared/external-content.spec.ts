import { prebuiltAppConfig } from '@mlc-ai/web-llm';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCAL_CHAT_MODELS } from '../apps/local-chat/local-chat-models';
import { PODCASTS } from '../apps/podcasts/podcast-catalog';

import {
  EXTERNAL_CONTENT,
  EXTERNAL_CONTENT_NOTICE,
  EXTERNAL_TRIGGERS,
  ExternalContentEntry,
  LINK_ONLY_HOSTS,
  LOOPBACK_GATEWAY_HOST,
  SAFARI_ENTERED_SITES
} from './external-content';

/**
 * web 的源码根（`src/`）。构建会把 `public/` 原样复制进产物，那里的 `saltline.html` 不在 `src/` 里，
 * 不属于这次扫描；它由 `saltline.spec.ts` 守住「自包含、不引用外部脚本样式与媒体」。
 */
const SRC = resolve(import.meta.dirname, '../..');

/** 清单本身不参与扫描：它按主机名登记，不写成 URL，但说明文字里难免带着主机。 */
const REGISTRY = join('app', 'shared', 'external-content.ts');

/** 测试脚手架目录：只被单测引用、不进构建产物，和 `*.spec.ts` 一样不参与扫描。 */
const TESTING_DIR = join('app', 'testing') + sep;

/**
 * 出现在源码里、但不是网络请求目标的主机，每一项写明为什么不会发请求。
 * 这是对账用的噪音名单，不是给用户看的说明，所以放在测试里，不进清单。
 */
const NOT_A_REQUEST: Readonly<Record<string, string>> = {
  'www.w3.org': 'SVG 的 xmlns 命名空间字符串，只是标识符，从不被请求',
  localhost: '种子文本里「打开 http://localhost:3000」的示例，指向用户自己的本机，不是外网',
  'mediawiki.org': '与维基接口返回的错误类型（type 字段）比较用的标识符常量，从不被请求'
};

/** D-04 改成指向清单之前逐一点名的外网主机：清单不能比这份少。要删减得先改 D-04 的结论。 */
const D04_HOSTS = [
  'upload.wikimedia.org',
  'commons.wikimedia.org',
  'basemaps.cartocdn.com',
  'nominatim.openstreetmap.org',
  'api.open-meteo.com',
  'icons.duckduckgo.com',
  'www.youtube.com'
];

/**
 * 写成 URL 的外网主机：`http(s)://` 与 `ws(s)://` 之后的主机名，忽略用户名密码与端口。
 * 子域用模板占位的（例如 `https://${sub}.cdn.example.org`）去掉占位，取固定的那一段。
 */
const URL_HOST = /\b(?:https?|wss?):\/\/(?:[^\s/@'"`<>]+@)?(?:\$\{[^}]*\}\.)?([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*)/g;

const hostsIn = (source: string): string[] => [...source.matchAll(URL_HOST)].map(match => match[1].toLowerCase());

const REGISTERED: ReadonlySet<string> = new Set([
  ...EXTERNAL_CONTENT.map(entry => entry.host),
  ...LINK_ONLY_HOSTS.map(entry => entry.host),
  LOOPBACK_GATEWAY_HOST,
  ...Object.keys(NOT_A_REQUEST)
]);

const PODCAST_AUDIO_REDIRECTS = ['dcs-cached.megaphone.fm'];

/** 一段源码里没有登记的外网主机（去重、排序）。 */
const unregisteredHosts = (source: string): string[] =>
  [...new Set(hostsIn(source))].filter(host => !REGISTERED.has(host)).sort();

/** `src/` 下参与对账的源码：ts / html / scss，不含单测、测试脚手架与清单自己。返回相对 `src/` 的路径。 */
function sourceFiles(): string[] {
  return readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter(
    file =>
      /\.(?:ts|html|scss)$/.test(file) &&
      !file.endsWith('.spec.ts') &&
      !file.startsWith(TESTING_DIR) &&
      file !== REGISTRY
  );
}

const read = (file: string): string => readFileSync(join(SRC, file), 'utf8');

const entryOf = (host: string): ExternalContentEntry => {
  const entry = EXTERNAL_CONTENT.find(item => item.host === host);
  if (!entry) throw new Error(`清单里没有 ${host}`);
  return entry;
};

function webLlmHosts(): string[] {
  const ids = new Set<string>(LOCAL_CHAT_MODELS.map(model => model.id));
  const modelSources = prebuiltAppConfig.model_list
    .filter(record => ids.has(record.model_id))
    .flatMap(record => [record.model, record.model_lib].flatMap(hostsIn));
  return [...modelSources, 'us.aws.cdn.hf.co'];
}

describe('源码里的外网主机与清单对账', () => {
  it('src 里出现的每个外网主机都登记过：在清单里、在「只是链接」名单里，或明确不是请求', () => {
    const unregistered = sourceFiles().flatMap(file => unregisteredHosts(read(file)).map(host => `${host}（${file}）`));
    expect(unregistered).toEqual([]);
  });

  it('只豁免已披露的回环网关，不豁免其他本机或局域网地址', () => {
    expect(unregisteredHosts('ws://127.0.0.1:9000/chat http://127.0.0.2 http://192.168.0.1')).toEqual([
      '127.0.0.2',
      '192.168.0.1'
    ]);
    expect(EXTERNAL_CONTENT_NOTICE.map(note => note.en).join(' ')).toContain(LOOPBACK_GATEWAY_HOST);
  });

  it('WebLLM 预置清单和下载重定向的主机都有披露', () => {
    const disclosed = new Set(EXTERNAL_CONTENT.map(entry => entry.host));
    expect(webLlmHosts().filter(host => !disclosed.has(host))).toEqual([]);
  });

  it('播客封面、音频和发布方重定向的主机都有披露', () => {
    const artwork = PODCASTS.map(show => new URL(show.artwork).host);
    const audio = PODCASTS.flatMap(show =>
      show.episodes.flatMap(episode => (episode.audio ? [new URL(episode.audio).host] : []))
    );
    for (const host of artwork) expect(entryOf(host).trigger).toBe('on-open');
    for (const host of [...audio, ...PODCAST_AUDIO_REDIRECTS])
      expect(entryOf(host).apps).toContain('apps.podcasts.name');
  });

  it('登记的主机在源码或依赖的运行时配置中有出处', () => {
    const used = new Set([
      ...sourceFiles().flatMap(file => hostsIn(read(file))),
      ...webLlmHosts(),
      ...PODCAST_AUDIO_REDIRECTS,
      ...PODCASTS.flatMap(show => show.episodes.flatMap(episode => (episode.audio ? hostsIn(episode.audio) : [])))
    ]);
    const stale = [...REGISTERED].filter(host => !used.has(host)).sort();
    expect(stale).toEqual([]);
  });

  it('新增一个未登记的主机时单测会失败：对账会把它报出来（自检）', () => {
    const fake = [
      "fetch('https://tracker.example.net/collect?id=1');",
      'const tile = `https://${sub}.cdn.example.org/${z}/${x}.png`;',
      '<img src="http://images.example.com/a.png" alt="" />',
      'const socket = new WebSocket("wss://live.example.io/feed");'
    ].join('\n');
    expect(unregisteredHosts(fake)).toEqual([
      'cdn.example.org',
      'images.example.com',
      'live.example.io',
      'tracker.example.net'
    ]);
  });

  it('已登记的主机与端口、用户名密码、路径的各种写法都认得出，不会误报', () => {
    const fake = [
      "fetch('https://en.wikipedia.org/w/api.php');",
      'const tile = `https://basemaps.cartocdn.com/${z}/${x}/${y}.png`;',
      'open http://localhost:3000 and give it a second',
      'xmlns="http://www.w3.org/2000/svg"',
      'const id = `https://${host}/path`; // 主机完全由用户输入决定，没有固定的一段，不在对账范围'
    ].join('\n');
    expect(hostsIn(fake)).toEqual(['en.wikipedia.org', 'basemaps.cartocdn.com', 'localhost', 'www.w3.org']);
    expect(unregisteredHosts(fake)).toEqual([]);
  });
});

describe('外网内容清单本身', () => {
  it('主机唯一，只写主机名（不含协议、路径与端口），且不与「只是链接」名单重复', () => {
    const hosts = EXTERNAL_CONTENT.map(entry => entry.host);
    expect(new Set(hosts).size).toBe(hosts.length);
    for (const host of [...hosts, ...LINK_ONLY_HOSTS.map(link => link.host)])
      expect(host, `${host} 应当只是主机名`).toMatch(/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/);
    const linkOnly = LINK_ONLY_HOSTS.map(link => link.host);
    expect(new Set(linkOnly).size).toBe(linkOnly.length);
    expect(hosts.filter(host => linkOnly.includes(host))).toEqual([]);
    expect(hosts.filter(host => host in NOT_A_REQUEST)).toEqual([]);
    expect(linkOnly.filter(host => host in NOT_A_REQUEST)).toEqual([]);
  });

  it('每项的应用名称、触发方式和中英文说明都已登记', () => {
    const triggers = Object.keys(EXTERNAL_TRIGGERS);
    for (const entry of EXTERNAL_CONTENT) {
      expect(triggers, `${entry.host}.trigger`).toContain(entry.trigger);
      expect(entry.apps.length, `${entry.host}.apps`).toBeGreaterThan(0);
      for (const app of entry.apps) expect(app.trim(), `${entry.host}.apps`).not.toBe('');
    }
    const copies = [
      ...EXTERNAL_CONTENT.flatMap(({ purpose, sends, when }) => [purpose, sends, when]),
      ...LINK_ONLY_HOSTS.map(link => link.reason),
      ...Object.values(EXTERNAL_TRIGGERS).flatMap(trigger => [trigger.label, trigger.meaning]),
      ...EXTERNAL_CONTENT_NOTICE,
      SAFARI_ENTERED_SITES
    ];
    for (const { en, zh } of copies) {
      expect(en.trim()).not.toBe('');
      expect(zh.trim()).not.toBe('');
    }
    for (const [host, reason] of Object.entries(NOT_A_REQUEST)) expect(reason.trim(), `${host} 的理由`).not.toBe('');
  });

  it('D-04 点名的每个外网主机都在清单里', () => {
    const hosts = EXTERNAL_CONTENT.map(entry => entry.host);
    expect(D04_HOSTS.filter(host => !hosts.includes(host))).toEqual([]);
  });

  it('不再加载 Google Fonts：清单里没有字体主机（字体栈落到系统字体）', () => {
    const hosts = EXTERNAL_CONTENT.map(entry => entry.host);
    expect(hosts).not.toContain('fonts.googleapis.com');
    expect(hosts).not.toContain('fonts.gstatic.com');
  });

  it('地名搜索点名了会发送的内容，且只在用户操作后请求', () => {
    const nominatim = entryOf('nominatim.openstreetmap.org');
    expect(nominatim.sends.en).toMatch(/search words/i);
    expect(nominatim.trigger).toBe('on-action');
  });

  it('GitHub 授权由登录操作触发，公开说明令牌保存位置和推送内容', () => {
    const github = entryOf('github.com');
    expect(github.trigger).toBe('on-action');
    expect(github.apps).toEqual(['apps.vscode.name', 'apps.github.name']);
    expect(github.sends.en).toContain('encrypted in this desktop’s IndexedDB');
    const exchange = entryOf('vscode.aiao.io');
    expect(exchange.apps).toEqual(github.apps);
    expect(exchange.sends.en).toContain('authorization code');
    const api = entryOf('api.github.com');
    expect(api.apps).toEqual(['apps.github.name']);
    expect(api.sends.en).toContain('files and commit details');
  });

  it('统一写明所有请求至少让第三方看到用户的 IP，也写明了 Safari 里用户输入的站点', () => {
    expect(EXTERNAL_CONTENT_NOTICE.map(note => note.en).join(' ')).toMatch(/IP address/);
    expect(SAFARI_ENTERED_SITES.en).toMatch(/directly/i);
    expect(SAFARI_ENTERED_SITES.en).toMatch(/open the address in your browser/i);
  });
});

describe('Safari 原站访问', () => {
  it('运行时代码、界面与清单不再依赖阅读代理', () => {
    const readerSources = sourceFiles().filter(file => /r\.jina\.ai|data-reader|fetchReader/.test(read(file)));
    expect(readerSources).toEqual([]);
    expect(EXTERNAL_CONTENT.some(entry => entry.host === 'r.jina.ai')).toBe(false);
    expect(SAFARI_ENTERED_SITES.en).not.toMatch(/Reader|refuses embedding/);
  });
});
