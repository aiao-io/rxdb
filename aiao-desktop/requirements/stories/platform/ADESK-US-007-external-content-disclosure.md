---
id: ADESK-US-007
title: 外网内容来源与隐私说明
status: Done
priority: High
epic: ADESK-EPIC-001
created: 2026-11-13
updated: 2026-11-14
tags: [platform, privacy, external-content]
dependsOn: []
capabilities: []
---

# 用户故事：外网内容来源与隐私说明

## 作为/我想要/以便

**作为** 使用线上 Aiao Desktop 的人
**我想要** 知道桌面会向哪些第三方发送什么、为什么发送
**以便** 在输入网址、搜索地名或打开壁纸之前，就清楚这些内容来自哪里、哪些信息会离开我的浏览器。

## 范围边界

### In Scope

- **外网依赖清单**：[D-04](../../decisions.md#d-04外网内容可缺失) 列出的每一项都写明第三方主机、用途、会发送的数据和触发方式（打开应用就请求，还是用户操作后才请求）。所有请求至少让第三方看到用户的 IP；Safari 直接向目标站点请求原页，地名搜索会把搜索词发给 Nominatim。
- **桌面里能找到说明**：从桌面内的入口（建议放在「关于本机」）打开一页说明，列出上面的清单；说明 Safari 原站页面使用独立临时会话。
- **清单随代码走**：外网主机登记在代码里的一份清单中，说明页由它渲染；D-04 交付后指向这份清单，不再另写一份主机列表。web 源码里出现的外网主机必须在清单里，或在「只是链接、不发请求」的名单里，否则单测失败。

### Out of Scope

- 外网内容本地化与无网占位：仍是[候选方向](../../future-requirements.md)；本故事只说明现状，不改变请求方式。
- 同意弹窗、按来源关闭外网请求、用户可配置的代理。
- 法务条款的审定：本故事写事实，不写条款。
- 服务端日志与分析：产品没有服务端（[D-03](../../decisions.md#d-03只有前端不带任何密钥)）。

## 验收标准

| #   | 前置条件         | 操作                           | 预期结果                                                                                       | 状态 |
| --- | ---------------- | ------------------------------ | ---------------------------------------------------------------------------------------------- | ---- |
| 1   | 正式构建         | 从桌面里的入口打开外网内容说明 | 页面列出 D-04 的每一项外网依赖：第三方主机、用途、会发送的数据、触发方式                       | ✅   |
| 2   | 打开 Safari      | 输入普通网站地址               | 普通网址直接加载原站，无阅读模式，网页占满内容区                                               | ✅   |
| 3   | 当前源码         | 运行 web 单测                  | 源码里出现的每个外网主机都在清单里登记，或在「只是链接」名单里；新增一个未登记的主机时单测失败 | ✅   |
| 4   | 外网请求全部拦截 | 冒烟里打开说明页               | 页面可达、没有页面错误（说明页不依赖外网）                                                     | ✅   |
| 5   | 清单交付后       | 对照 D-04 与说明页             | D-04 指向清单文件，没有第二份主机列表                                                          | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：#1、#2、#4 由 `aiao-desktop-e2e:e2e` 的 `external-content` 检查组（`groups/external-content.mjs`；拆分后的位置见 [ADESK-US-008](ADESK-US-008-smoke-suite.md)）覆盖，检查项依次是 `externalContent.pageListsEveryHost`（#1）、`safari.liveWebsite` 与 `safari.noBrowserToolbar`（#2）、`externalContent.reachableOffline`（#4）；#3 是 web 单测（`aiao-desktop-web:test`）`shared/external-content.spec.ts` 里的「src 里出现的每个外网主机都登记过」与自检「新增一个未登记的主机时单测会失败」；#5 是文档检查，需求门禁校验 D-04 里指向清单的链接有效。

## 技术笔记

- 现状清单来自对源码的检索，实现时以检索结果为准：`images.unsplash.com`（壁纸）、`upload.wikimedia.org` 与 `commons.wikimedia.org`（照片）、`basemaps.cartocdn.com`（地图瓦片）、`nominatim.openstreetmap.org`（地名搜索）、`api.open-meteo.com`（天气）、`icons.duckduckgo.com`（网站图标）、`www.youtube.com`（Safari 里的视频嵌入）。种子内容里还有一些网址（维基百科、MDN、Apple 等），是否发请求取决于 Safari 里的操作，实现时逐个确认归入「清单」还是「只是链接」。2026-12-01 首屏优化移除 Google Fonts 加载（拍板选项 A），字体主机不再请求，清单与 index.html 同步删去。
- 站点已公开托管（[ADESK-US-003](ADESK-US-003-cloudflare-pages-deploy.md)），所以本故事不等绑定自定义域名（[ADESK-US-004](ADESK-US-004-custom-domain.md)）。
- 外网内容拿不到时桌面照常工作（D-04）。2026-11-16 按用户要求移除阅读代理，同时更新说明页的当前行为。

## 实现文件

- `aiao-desktop/apps/web/src/app/shared/external-content.ts`（新增）— 外网主机清单：主机、用途、会发送的数据、触发方式。
- `aiao-desktop/apps/web/src/app/apps/about/` — 说明页入口（建议放在「关于本机」）。
- `aiao-desktop/apps/web/src/app/apps/safari/` — 原站页面。
- `aiao-desktop/requirements/decisions.md` — D-04 改为指向清单。
- `aiao-desktop/apps/e2e/src/smoke.mjs` — 说明页检查组。

## 本轮验收（2026-11-14）

桌面说明页、Safari 阅读模式的发送提示、主机清单与源码扫描、D-04 单一清单引用均已实现。说明页在正式构建和外网全部拦截的 `external-content` 组中验收；清单负向夹具由 web 单测覆盖。

原始记录：[Chromium最终聚合检查](../../evidence/2026-11-14/chromium-verify.json)、[verify.txt](../../evidence/2026-11-14/verify.txt)；执行环境、命令和证据边界见[证据索引](../../evidence/2026-11-14/README.md)与[验收台账](../../verification-report.md)。

## 阅读模式移除（2026-11-16）

按用户要求删除 Reader 按钮、正文抽取服务和 Markdown 转换。普通网页使用临时会话直接加载原站，不向阅读代理发送网址。若网站阻止内嵌，或用户需要已有登录状态，可点“Open in Browser”。阅读列表仍是书签数据，不受影响。

回归入口：`pnpm nx run aiao-desktop-e2e:e2e --args='--group=external-content --parallel=1'`；无障碍回归用同一命令把组名换成 `a11y`。`external-content` 组用受控网站响应覆盖百度地址及另一普通域名的原站加载、表单提交、前进后退、刷新、无阅读代理请求、临时会话隔离、宿主跨源隔离及外部打开；`a11y.safari.*` 检查新链接的名称、Tab / Enter 路径与 axe。2026-11-16 上述两组在正式构建上通过；web 的 1352 条单测、既有覆盖率门槛、web/e2e 的 lint 与 typecheck 通过。受控响应不代表百度线上可用性；另用真实网络确认本地正式构建可显示百度首页，证据与边界见[本次验收](../../evidence/2026-11-16/safari-no-reader/README.md)。`externalContent.safariHintShown` 当时检查原站页面上的浏览器打开提示。

## Safari 界面更新（2026-12-05）

普通网页占满 Safari 内容区。`external-content` 组的 `safari.noBrowserToolbar` 检查工具栏已移除。`a11y.safari.frameNamed` 通过键盘打开网页并核对 iframe 的可访问名称。

起始页的内置收藏按豆包、百度、文心助手排序。图标取自豆包和百度官网以及文心助手的应用清单，随网页构建发布。已有库首次读取 Safari 数据时迁移收藏种子到版本 2，保留个人收藏。`safari-storage` 组的 `safariStorage.defaultFavourites` 核对起始页的三个地址、顺序及图标加载，`desktop-data.spec.ts` 覆盖新建和升级。

`Safari` 起始页底部的隐私报告已移除，由 `safari-storage` 组的 `safariStorage.noPrivacyReport` 检查。

## References

- [ADESK-EPIC-001](../../epics/ADESK-EPIC-001.md)
- [D-04 外网内容可缺失](../../decisions.md#d-04外网内容可缺失)
- [ADESK-US-003 一键发布到 Cloudflare Pages](ADESK-US-003-cloudflare-pages-deploy.md)
- [ADESK-US-004 绑定自定义域名与同站托管](ADESK-US-004-custom-domain.md)
