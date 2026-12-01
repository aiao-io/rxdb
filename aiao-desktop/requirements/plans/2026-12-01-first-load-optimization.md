# aiao-desktop 首次加载资源优化方案

研究日期：2026-12-01。依据本分支（012-web-desktop-product，c59767e0）当天的正式构建（dist/aiao-desktop/apps/web/browser，Dec 1 16:09）与既有需求决策（D-21、US-130、US-206、US-132）。

## 一、现状测量（2026-12-01 实施 P0+P1 前的口径，实施后变化见各节「已实施」注记）

### 1.1 官方首屏口径（initialFootprint = Angular initial 预算口径）

`index.html` 的 `<script>` 静态 import 闭包 + 样式：**1267 KiB raw / 394 KiB gzip（level 9），69 个文件**。

build 预算 `maximumWarning: 1.3mb / maximumError: 1.5mb`，当前余量约 **64 KiB（5%）**。

主要构成（raw）：

| 文件              | 大小  | 内容                                                          |
| ----------------- | ----- | ------------------------------------------------------------- |
| main-*.js         | 294K  | 桌面外壳（Finder/Dock/菜单栏/壁纸/窗口框架）                  |
| chunk-lGYspBXg    | 225K  | RxDB core（根层 `provideRxDB` + `provideI18n` 强制入首屏）    |
| chunk-D-qyGfJs    | 155K  | Angular core（已 zoneless）                                   |
| chunk-BmjW2OJo    | 102K  | 数据装配：entities、DesktopData、17 域种子登记、守卫、TabSync |
| styles-*.css      | 106K  | 整套桌面设计系统（22K gz）                                    |
| 其余 ~60 个 chunk | ~385K | 外壳组件与共享代码                                            |

### 1.2 关键路径上、但不在口径里的下载

| 项                                                                                            | 大小                          | 时机                                                                                   |
| --------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------- |
| zh 目录 chunk（BJ80X4mM）                                                                     | 91K raw / 27K gz              | 实施前 `main.ts` 在**所有设备**上 bootstrap 前 `await`；实施后仅 zh 设备 await（P1-1） |
| sqlite 适配器边界（BI-RzctQ）+ 依赖（WpJ2rpT9）                                               | 12K + 172K                    | 开机连库时按需（US-132 AC15，设计良好）                                                |
| sqlite worker 链（VJQHU2PG 11K / TY2XTRLV 65K / IEF6LNM6 391K / LEGG5YE2 20K / 74S3B6DX 16K） | ~500K                         | 开机连库时（在开机画面期间，不阻塞首帧）                                               |
| wa-sqlite.wasm                                                                                | 824K（OPFS 路径）             | 开机连库时                                                                             |
| 当前壁纸                                                                                      | 0.9~1.9MB（1 张 JPG，实施前） | 桌面渲染背景；已转 WebP（P0-1），6 张全尺寸合计 3.85MB（-47%）                         |
| Google Fonts CSS + woff2                                                                      | 外部、**渲染阻塞**            | 实施前 index.html `<head>` 同步样式表；已移除（P1-2）                                  |

开机连库链合计约 **1.5MB raw**，完全不受预算与 compare-initial 门禁约束。

### 1.3 Service Worker 首访后台预缓存

D-21 规定 prefetch 桌面 HTML、所有应用 JS/CSS、SQLite WASM 与安装图标。当前 ngsw.json 实测：

| 组         | 模式     | 实测                 | 说明                                                                                    |
| ---------- | -------- | -------------------- | --------------------------------------------------------------------------------------- |
| desktop    | prefetch | **8.2MB / 321 文件** | 全部 177 个根级 JS（含懒加载应用的 chunk）、/icons/**（1.8MB）、2 个 wasm（2.4MB）、CSS |
| wallpapers | prefetch | **7.4MB / 13 文件**  | 6 张全尺寸壁纸 + 6 张缩略图（D-21 未要求）；已改 lazy 并转 WebP 3.85MB（P0-1）          |
| on-demand  | lazy     | 103.5MB              | vendor（pyodide/tsgo/pnpm 等终端运行时）、saltline.html 等，仅按需下载                  |

每次发版后，已安装的用户首次访问会后台下载 **15.6MB**（SW 注册策略 `registerWhenStable:30000` 已避免与首屏竞争，设计良好）。dist 总体 123MB，绝大部分是终端的按需运行时。

### 1.4 已经做对的（方案不碰这些）

vendor/saltline 按需（on-demand 组）、17 个数据域种子按需、sqlite 适配器按需（AC15）、US-130/US-206 运行时懒加载验收、静态开机闪屏、`registerWhenStable:30000`、zoneless。

## 二、优化方案

### P0-1 壁纸组改 lazy（-7.4MB 首访预缓存，不碰 D-21）✅ 已实施

D-21 的预缓存清单里**没有壁纸**。把 ngsw-config 的 `wallpapers` 组改成 `installMode: lazy`：

- 收益：每次发版后的首访后台下载 15.6MB → 8.2MB。
- 代价：lazy 组是 cache-first，壁纸用过一次即缓存；仅「新装后立即离线」这一边缘场景桌面背景退化为底色，且离线重开不受影响（默认壁纸在首访时已进运行时缓存）。
- 验证：改 `apps/web/ngsw-config.json` 一处；跑 `nx run aiao-desktop-web:build` 后核对 ngsw.json；冒烟的 `pwa` 组回归（壁纸断言在 pwa 组，不在 offline-resources 组）。

**已实施（2026-12-01，含用户拍板「图片可以使用 webp 压缩」）**：wallpapers 组改 lazy；12 张壁纸 JPG→WebP（cwebp，全尺寸 3.85MB，-47%，sources.json 的 bytes/sha256 重记）；`wallpaper.ts` 与 spec 同步 .webp；pwa 冒烟 `wallpapersPrecached` 改名 `wallpapersLazy`（断言 lazy 模式 + 13 URL），`wallpapersOffline` 语义改为「在线走真实 UI 切换六张壁纸、离线只验证已用过的当前壁纸仍显示」（用户拍板：离线不是关键功能、不主动预加载）；D-24、US-113 已同步修订。

### P0-2 把开机链纳入测量门禁（防隐性回归）✅ 已实施（story 待办）

`initialFootprint`（harness/chunks.mjs）明确不含 Worker、动态模块、wasm、字体。开机链 ~1.5MB raw 无任何门禁，`compareStartup` 也只有时间口径。

- 改动：`compare-initial.mjs` 增加第二度量 `bootBytes`：sqlite 适配器闭包（`sqliteAdapterScripts()` 已存在）+ 其 worker 静态闭包（worker 文件也可走 `staticImports`）+ wa-sqlite wasm + zh 目录 chunk；check 规则与 initial 一致（不增长）。
- 可选：`compareStartup` 的 `sample()` 里同时累计 `ready` 之前的传输字节（network 事件已开启）。
- **待办**：落一个 ADESK story（如 US-2xx：首次加载字节门禁），AC 引用 compare-initial 新度量——本批只落了实现与门禁，故事编号待需求工作流分配。

**已实施（2026-12-01）**：`chunks.mjs` 新增 `workerScripts` / `zhCatalogScripts` / `bootFootprint`（实测 21 文件、3.9MB raw / 1.46MB gzip；与 initialFootprint 允许重叠，是开机链整体上限）；`compare-initial.mjs` 升 v2，checks 增加 `bootRawDoesNotGrow` / `bootGzipDoesNotGrow`；`chunks.spec.mjs` 12 用例含真实 dist 守卫断言。对比当日基线：boot +582B raw / +254B gzip、initial +299B raw / +191B gzip——都是本批特征成本（P1-1 条件判断 +69B；schema 2026120101 升级步骤的中文 summary 进闭包 +230B/+513B），1.3mb 预算内余量 4.8%，发版时随基线重定。

### P1-1 zh 目录按设备语言条件预热（en 设备关键路径 -27KB gz + 一个 RTT）✅ 已实施

`main.ts` 实施前无条件 `await warmDesktopZhCatalog()`（US-132 AC6 要求 zh 设备首屏中文，这个设计是对的）。改为：

```ts
if (shouldAwaitZhCatalog(navigator.language)) {
  await warmDesktopZhCatalog(); // zh 设备首屏即中文
}
// 非 zh 设备：zhCatalog 在模块求值时已开始下载（所有设备都取回），只是不阻塞 bootstrap
```

- 收益：非中文设备 bootstrap 提前一个 RTT；中文设备行为不变。
- 风险：`navigator.language` 在 bootstrap 前可用，无。
- 验证：web 单测补 `navigator.language` 两种分支；冒烟 locale 组回归。

**已实施（2026-12-01）**：`desktop-i18n.ts` 新增导出 `shouldAwaitZhCatalog`（`/^zh([-_]|$)/i`，覆盖 zh/zh-CN/zh-Hans/zh_CN，zho 不命中；8 条单测红→绿）；`main.ts` 条件 await。语言偏好本身仍由持久化 I18nSettings 在 i18n.init（DesktopData.ready 后）应用——本改动只影响「等不等 zh 目录」，不影响偏好解析时序。

### P1-2 去掉渲染阻塞的外部字体（已拍板：选项 A，2026-12-01 实施）

实施前：index.html 同步加载 fonts.googleapis.com CSS（Inter 可变字重全轴 + JetBrains Mono），是首屏唯一的跨域渲染阻塞资源；外网不可用时还要等它失败（D-04 精神下不应依赖）。

| 选项                 | 改动                                                                                                        | 收益                                | 代价                                                                                              |
| -------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------- |
| A. 删除 Google Fonts | 删一行 link                                                                                                 | 零外部依赖、零请求                  | Linux/Android 字体栈退化为 Helvetica/Arial；macOS/Windows 视觉不变（栈首是 SF Pro/-apple-system） |
| B. 非阻塞加载        | `media="print" onload` 技巧或 preload + onload swap                                                         | 保留字体、不阻塞渲染                | 仍依赖外网；SW 不缓存跨域字体                                                                     |
| C. 自托管            | `@fontsource/inter` + `@fontsource/jetbrains-mono` 进依赖，@font-face 子集 + `font-display: swap` + preload | 离线字体一致、SW 可缓存、去渲染阻塞 | 增加 ~100-200KB 资产（可只留 latin 子集）、字体许可登记                                           |

推荐 **C**（与产品 offline 定位一致；构建产物里已有字体子集化的先例——styles 的 `fonts.inline: false` 说明字体策略被关注过）。若拍板 A，改动最小。

**拍板（2026-12-01）：选项 A。** 已实施：index.html 删除 fonts.googleapis.com / fonts.gstatic.com 的 preconnect 与 stylesheet link；`external-content` 清单同步删去两条字体主机（web 单测对账与 e2e 冒烟跟着清单走，无独立断言）；`styles.scss` 的 `--font-ui` / `--font-mono` 字体栈名字保留，无 @font-face 时浏览器自然落到系统字体。

### P2-1 JS 预缓存范围收缩（-4~6MB，**需拍板改 D-21**）

D-21 承诺「离线重开 + 首次打开尚未执行过的内置应用」，因此全部 177 个根级 JS 进 prefetch。若要收缩，只有两种符合 ngsw glob 表达能力的做法：

- **方案 X：desktop 组改正向清单**。prefetch 只列 `/main-*.js`、`/styles-*.css`、`/worker-*.js`（含 worker-chunk-*）、`/sqlite-wasm/*.wasm`、icons 等；`/chunk-*.js` 全部转 lazy。首屏闭包的 chunk 首访随页面加载自动进运行时缓存；懒加载应用的 chunk 首次打开时下载（cache-first，之后离线可用）。**离线承诺降级为「已打开过的应用离线可用」**，与 D-21 冲突。
- **方案 Y：构建后重写 ngsw.json**。用 e2e harness 已有的 `initialScripts()` / `sqliteAdapterScripts()` 闭包计算脚本，构建后把 desktop 组的 urls 精确替换为「首屏闭包 + 开机链 + 图标」，大懒加载 chunk（Terminal 422K、GitHub 226K、pdfjs+three 438K 等）转 lazy。收益精确、不误伤首屏，但 D-21 同样要改，且多一个后处理脚本要维护与测试。

两个方案都动产品承诺，须由用户拍板。若接受，推荐 X（简单、可审计）。预期：首访后台下载 8.2MB → 约 2-4MB（取决于 icons 是否保留在 prefetch）。

**2026-12-01 用户拍板的方向**：离线不是关键功能、不主动预加载；PWA 预缓存策略**后续统一调整**时再整体考虑——方向是安装 PWA / Chrome「在应用中打开」之后（`display-mode: standalone` 检测）才开始渐进加载离线资源，普通浏览器访问不预加载。本批不实施。

### P2-2 深水区：boot 链与 RxDB 瘦身（调研项，收益中等、风险中等）

- **worker 链 391K（IEF6LNM6）归因**：这是开机必下的最大单文件。定位其组成（comlink + RxDB 存储协议 + sqlite glue 是否与主包重复编译），看能否与主 chunk 共享或精简。两个 175K 的 V3ZSONUZ / V3TOR3VS 字节数完全相同、仅第 8 字节不同，疑似同一 worker 的两份变体，值得确认是否都需要 prefetch。
- **RxDB core 225K 与数据装配 102K 锁在首屏**：根层 `provideRxDB` + `provideI18n` 所致。结构性缓解 = App 先渲染纯静态 BootScreen 壳、DesktopPage 懒加载（initial 可降约 330K raw，FCP 提前）；但 ready 时间不变（同一批字节只是晚下载），且改动面大。仅当 1.3mb 预算告急（余量已 5%）时才值得做，现记录为逃生门。
- **壁纸格式** ✅ 已实施（2026-12-01，随 P0-1）：6 张全尺寸 JPG → WebP，合计 3.85MB（-47%）；AVIF 未采用（用户指定 webp）。

## 三、建议落地顺序

1. **P0-1 + P0-2** ✅ 已实施（2026-12-01）：壁纸 lazy + WebP + boot 字节门禁。
2. **P1-1** ✅ 已实施（2026-12-01）：zh 条件预热。
3. **P1-2** ✅ 已实施（2026-12-01）：按选项 A 移除 Google Fonts。
4. **P2-1**：JS 预缓存收缩待用户拍板是否修改 D-21（方向见 P2-1 注记，与 PWA 策略统一调整）。
5. **P2-2**：作为后续调研 story，先出归因报告再决定是否动代码（391K worker 归因 + RxDB 首屏结构；壁纸格式已随 P0-1 完成）。

每步验证（nx target 的 cwd 是 `aiao-desktop/apps/e2e`，`--baseline-dist` 相对该目录解析；下面用绝对路径）：`pnpm nx run aiao-desktop-web:build --configuration=production` → `node aiao-desktop/apps/e2e/src/compare-initial.mjs --baseline-dist=<旧产物>/browser --dist=<新产物>/browser`（或 `--measure-startup`）→ 冒烟 `pwa`、`lazy-loading`、`language`、`external-content`、`offline-resources` 组 → `deploy-test`。

## 四、待拍板 / 待办

1. D-21 是否允许修改（P2-1 的前提）：离线承诺维持「全部内置应用」还是放宽为「已打开过的应用」？与「PWA 预缓存策略统一调整」（安装/在应用中打开后才渐进加载）一并考虑。
2. ~~字体方案选 A（删除）/ B（异步）/ C（自托管）~~ 已拍板 A（2026-12-01），已实施。
3. P2-2 是否立项调研（391K worker 归因 + RxDB 首屏结构）？
4. P0-2 的 ADESK story（首次加载字节门禁）待需求工作流分配编号后落稿。
