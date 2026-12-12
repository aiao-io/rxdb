# aiao-vscode

浏览器内的本地开发工作台应用（Angular 22）。支持 CodeMirror / Monaco 编辑器切换，使用独立 OPFS Git 仓库、受控编译 Worker 与隔离预览；支持 JavaScript / TypeScript、React TSX、Vue SFC 和 Angular standalone 四类受控模板。

布局使用 `dockview-core`，图标使用微软官方 `@vscode/codicons`。界面沿用 VS Code Dark Modern 的活动栏、资源管理器、编辑标签、预览、问题 / 输出 / Console / 终端面板和状态栏。编辑标签可拖动拆分、合并与停靠；预览与编辑器在布局移动时保留实例、撤销记录和运行状态，支持一键重置布局。底部面板的标签与 VS Code 一样只有文字，在标签栏右键勾选即可显示或隐藏问题 / 输出 / Console / 终端。布局随项目保存在本地目录里（与打开的标签同处），直接打开、刷新、重启浏览器或切换项目时都按该项目上次的样子还原；只排布已打开的文件，地址栏不带布局。

首次进入空工作区时编辑区只有欢迎背景（与 VS Code 一样没有「欢迎」标签，点开第一个文件才出现第一个标签，关掉最后一个标签后原地回到欢迎背景），预览与底部面板按需打开；可选择导入文件夹、打开最近项目，或点击「初始化 Demo 项目」打开与「新建项目」相同的弹窗，填写名称并选择 React、Vue、Angular、Vanilla 模板后创建项目。后续重开恢复最近打开过的项目及其布局。范围与验收见 [requirements/stories/US-404](requirements/stories/US-404-browser-development-workbench.md)。

## 编辑器选择

打开左下角「设置」，在「文本编辑器 → 编辑器」选择 CodeMirror 或 Monaco，点击「确定」立即生效。
默认使用 CodeMirror；选择保存在此浏览器，刷新和重开项目后继续沿用。

切换保留已打开标签、未保存文本、选区和滚动位置；旧编辑器实例会释放，撤销历史在切换后重新开始。
两种编辑器共用工作台的保存、格式化、诊断和快捷命令。Monaco 按需加载，语言服务 Worker 与字体资源自托管。
Vue 文件在 Monaco 中暂按 HTML 语法展示；完整 Vue 语言服务另行评估。

## Markdown 插件预览

已预装 `shd101wyy.markdown-preview-enhanced@0.8.40`，默认启用。左侧「扩展」支持搜索、已安装／已启用／已禁用／可安装筛选、启停、卸载和重新安装；安装状态与启停偏好跨刷新保留。卸载立即关闭扩展宿主和预览，重新安装校验正式包资源后按需激活。
打开 `.md` 文件后，点击文档标签栏「打开 Markdown 侧边预览」，或按 `Ctrl/⌘ + K` 后按 `V`；`Ctrl/⌘ + Shift + V` 在当前组打开预览。编辑区右键和命令面板也提供入口。

预览实时读取未保存草稿，支持 HTML、相对图片、Mermaid 和 KaTeX；CodeMirror / Monaco 都可使用，切换编辑器保留预览宿主。工作台全局「打开预览」用于运行项目，Markdown 预览使用文档标签栏入口。
实现、可重跑验收和浏览器限制见 [Markdown 扩展加载与使用](requirements/markdown-extension-implementation.md)。

## 开发与构建

```sh
pnpm nx serve aiao-vscode          # 开发服务器 http://localhost:4320（同时起运行时宿主 :4331 / :4332）
pnpm nx build aiao-vscode          # 生产构建（默认配置，含 Service Worker；连带构建运行时宿主）
pnpm nx test aiao-vscode           # 内核 + Angular 外壳单测（vitest）
pnpm nx run aiao-vscode:verify-markdown-extension  # 已启动开发服务器时验证正式 Markdown 插件
pnpm nx run aiao-vscode:test-browser  # 真实 Chromium 探针（Git / 预览 / Angular）
pnpm nx e2e aiao-vscode-e2e        # Playwright e2e：四模板编辑 / 运行 / 提交 / 归档，布局 / 草稿 / 偏好恢复与分组预览标签
```

`test-browser` 生成的 US-404 Git 报告位于 `dist/apps/aiao-vscode/benchmarks/browser-workbench-git-us404.json`，不会覆盖仓库中保留的验收快照。

开发服务器与生产构建都需要 `assets` 目标先生成自托管资源（`public/browser-workbench-assets/`），Nx 已配置依赖。
两者还依赖 `runtime-hosts` 目标构建[运行时宿主](#运行时宿主)；首次构建会从 vivari.run 下载并校验包管理器打包件（约 9 MB），
下载失败或校验不符时构建明确失败。

## 目录结构

| 位置                           | 职责                                                          |
| ------------------------------ | ------------------------------------------------------------- |
| `src/app/`                     | Angular 外壳：RxDB 项目目录、编辑器挂载、连接与离线生命周期   |
| `src/workbench/`               | 框架无关内核：会话、Git / 编译协议、Dockview 布局、SCM 与差异 |
| `src/benchmark/`               | 真实浏览器探针：Git 持久化、预览隔离、Angular JIT / AOT       |
| `src/runtime-hosts/`           | 运行时宿主页入口与部署配置（工作台来源 → 宿主源）             |
| `scripts/`                     | 自托管资产构建与可重跑验证脚本                                |
| `requirements/`、`benchmarks/` | 故事、状态、路线图与验收证据快照                              |

## 部署静态资源

`assets` 目标把编译器 WASM、Git WASM、Worker、Angular 转译器、前端运行时、Dockview 样式、
Codicons 样式 / 字体 / 许可证和 SHA-256 资源清单生成到 `public/browser-workbench-assets/`，
随应用构建一起部署，路径由工作台的 `assetBaseURL`（默认 `/browser-workbench-assets/`）指定。

WASM 响应使用 `application/wasm`，JS 使用 `text/javascript`，CSS 使用 `text/css`，TTF 字体使用
`font/ttf`；跨源加载需要 `Access-Control-Allow-Origin: *` 与 `Cross-Origin-Resource-Policy: cross-origin`。
站点还必须返回 COOP / COEP 响应头（OPFS Git 与 JSPI WASM 依赖跨源隔离），本地 `serve` 与 e2e
静态服务（`--coop-coep`）已内置，生产托管需自行配置等价响应头。

工作台还是 [Aiao Desktop](../../aiao-desktop/README.md#接入集成应用) 的集成应用（[US-410](requirements/stories/US-410-desktop-embedding.md)）：
`main.ts` 先用 `@aiao/orbit/client` 与桌面握手再启动 Angular，工作台挂载后报告就绪；直接访问时不握手，启动流程不变。
桌面带 COEP，所以文档响应必须带 `Cross-Origin-Resource-Policy: cross-origin`（`public/_headers` 与本地 `serve` 已配置），
否则浏览器直接拦下嵌入。嵌入时通过文件输入导入文件夹副本，不请求跨源目录句柄。GitHub 授权由支持回跳的桌面代开，完成后在原工作台登录；独立访问与 PAT 路径保持不变。

资产里的 `.html`（Markdown 扩展宿主、VS Code webview 的 index / fake 页）由 iframe 直接导航，托管方必须原样返回，
不能重定向到去掉扩展名的地址：Service Worker 接管导航时不跟随这类重定向。Cloudflare Pages 默认会做这种重定向，
`public/_redirects` 用 200 改写关闭它，`pnpm nx run aiao-vscode:verify-pages-routing` 在本地 Pages 模拟中校验。
这类 308 不带 `Cache-Control`，浏览器会当永久重定向长期缓存：被重定向过的固定地址要换新，扩展宿主页因此带
`channel` 查询参数。

离线重开使用 Service Worker 缓存应用外壳、SQLite 启动资源和已经使用的编辑、预览资源。
普通标签页按需下载工具。安装为独立应用后，工作台在后台缓存编辑器、四种模板和受控预览资源。
重新打开已完整缓存的项目可以继续编辑和预览。缺资源或摘要不符会明确报错。

## 数据与恢复

代码文件与 `.git` 在 `aiao-browser-workbench/projects/<projectId>/` 下，由 Git Worker 独占。
编辑缓冲、已保存 revision 与 Git commit 是三个不同状态。保存按钮或 `Ctrl/⌘ + S` 只保存当前
源码文件；当前打开差异时保存其对应文件，其他未保存缓冲继续保留。`Ctrl/⌘ + Shift + S` 为
Save All，运行按钮和导出也会明确保存全部缓冲；保存与运行不会自动暂存或提交。

资源管理器单击文件打开斜体预览标签，同一编辑器组内的下次浏览替换干净的预览标签；双击或编辑后固定。不同组的预览互不替换。缩进大小与 SCM 操作按钮偏好在此浏览器持久化。

「导入文件夹（副本）」只把目录读入浏览器，编辑与保存不会修改原目录；保存状态明确显示「已保存在此浏览器」。

未保存文本缓冲单独保存为恢复草稿，刷新后仍保留未保存标记；不会改写已保存文件、暂存区或提交。输入先写入当前浏览器标签页的同步恢复日志，再异步写入项目目录数据库，数据库确认后清理日志，覆盖输入后立即刷新的窗口。恢复日志空间不足或数据损坏会在问题面板明确报告，损坏记录保留。清除站点数据仍会删除本地项目与草稿，应定期导出。

`Ctrl/⌘ + P` 打开文件搜索；`Ctrl/⌘ + Shift + P` 打开命令面板。编辑器启用 Tab 缩进，`Ctrl/⌘ + Enter`
在源码内沿用 CodeMirror 的插入行行为，在 Git 提交说明内提交暂存区。`Ctrl/⌘ + W` 关闭标签、
`Ctrl/⌘ + 反斜杠` 拆分、F2 重命名、`Ctrl/⌘ + B/J` 切换侧栏和底部面板。

刷新、关闭浏览器标签页或离开站点时不弹出浏览器确认。

顶部项目名打开命令中心，空查询提供文件、命令、最近项目和搜索入口；`>` 搜索命令，`?` 查看
快速访问方式。左右箭头沿当前项目的文件访问历史后退、前进。独立下拉保留工作区操作，
`Ctrl + R` 打开可搜索的最近项目列表；切换项目会保留未保存内容的确认流程。

Git 视图区分「暂存的更改」和「更改」，支持逐文件或批量暂存、取消暂存。文件有未保存编辑时
不能暂存该文件；提交只包含暂存区。点击文件打开只读双栏差异（`HEAD → index` 与 `index → worktree`）；
BOM、行尾和末尾换行变化单独说明，二进制只显示字节信息。丢弃更改和删除未跟踪文件必须确认。
更改默认按路径平铺，可在标题菜单切换目录树、按名称或状态排序；目录可折叠，菜单支持确认后批量丢弃更改。

从 GitHub 打开的仓库使用虚拟仓库模式，与 vscode.dev 的 GitHub Repositories 一致：保存文件后，
暂存更改并填写提交说明，点击「提交并推送」即可更新当前远端分支。「拉取」更新远端基线并保留
本地更改与暂存内容；同一文件双方修改或路径冲突时整体拒绝拉取，列出冲突文件。
「同步更改」先拉取，再提交并推送暂存内容；没有暂存内容时只拉取。拉取和同步前须保存未保存编辑。
入口位于源代码管理面板、标题栏、状态栏及命令面板的 `Git: 推送 / 拉取 / 同步更改`。

导出 ZIP 包含源码、资源、依赖锁、暂存区和 `.git`，不包含构建缓存。导入到全新项目空间，
不覆盖已有仓库。导出后可在 Node.js 26 与 pnpm 12 下执行 `pnpm install --frozen-lockfile`、
`pnpm build`，继续使用普通 Git。

OPFS 按站点隔离，清除站点数据会删除项目；数据库保存项目元数据、会话恢复草稿与用户偏好（`log: false`、`sync: None`），已保存源码与 Git 历史由 OPFS Git Worker 管理。请使用项目导出保留完整源码与历史。

## 支持范围

工作台要求安全上下文、OPFS、Web Locks 和 WebAssembly JSPI，完整功能以桌面 Chromium 验收。
即时编译预览也覆盖 WebKit。浏览器支持 `credentialless` 时使用无凭据 iframe，其他浏览器使用
外层 CSP 禁止内层预览发起导航请求，且依赖须打包到编译产物中。

受控编译预览运行在 `sandbox="allow-scripts"` 的 opaque origin iframe，无法读取 IDE 或其他项目的 DOM、
OPFS、数据库和登录凭据；消息通道只回传当前会话的诊断，不提供宿主文件写入接口。这个边界
不等于全网访问沙箱；不能据此宣称任意 JavaScript 的导航或 WebRTC 已被完全封锁。

受控预览只解析项目快照与固定依赖，支持本地模块、普通 CSS、图片与 Vue scoped style；
Angular 使用浏览器 JIT 与 TS 装饰器转换。受控编译不提供完整 TS 类型检查或任意插件执行。

## 浏览器交互终端

打开项目后，点击顶部「运行」会保存全部文件，自动展开底部项目终端，安装依赖并启动项目。
项目终端本身是一个 Shell：「运行」像手动输入一样先输入安装命令，成功后再输入启动脚本，
提示符、命令回显、耗时与普通终端一致。
优先使用 `package.json` 的 `packageManager` 声明（`npm@版本` 或 `pnpm@版本`）；未声明时，
根目录存在 `pnpm-lock.yaml` 就使用 pnpm，否则使用 npm。启动脚本优先选择非空的
`scripts.dev`，其次选择 `scripts.start`；缺少有效脚本或配置错误会明确报错。
安装成功后才执行启动脚本，安装进度、编译过程、服务输出与报错都实时显示。
启动脚本是 vite 且没写清屏配置时，「运行」会在命令后补 `--clearScreen false`（npm 写作
`-- --clearScreen false`），避免 vite 启动清屏冲掉安装过程；项目终端还设置了
`NODE_OPTIONS=--disable-warning=ExperimentalWarning`，屏蔽 vite 8 在 WebContainer 里走 WASI 时的实验特性警告；
并设置 `NG_HMR_TEMPLATES=0`：Angular 的组件模板热更新在 WebContainer 预览页里会被静默丢弃，改走整页刷新。
安装或服务仍在运行时，再次点击「运行」会聚焦现有进程；项目终端正在执行手动输入的命令时，
「运行」会提示先结束该命令。

点击顶栏终端图标、底部「终端」标签或按 `Ctrl + 反引号` 可打开终端。
终端惰性加载 xterm.js 与选定的运行时（默认 WebContainer），在浏览器里运行 Node.js；独立 Shell 会话支持手动输入
`node`、`npm`、`pnpm` 等命令，与项目终端共用当前项目源码。
在项目终端按 `Ctrl+C` 可停止安装或开发服务，回到提示符后可以继续输入命令；
在 Shell 中可中断当前前台命令。
开发服务器就绪后显示端口并打开独立服务预览，点击端口可重新打开。
服务预览沿用 WebContainer 的跨源 Service Worker 与浏览器存储上下文，和受控编译的 opaque origin 预览分别管理。
预览栏的刷新按钮继续使用受控编译预览，和顶部「运行」的项目进程独立。

终端初次挂载已保存源码。编辑器保存后同步到容器，终端新建、修改、删除的源码通过原子回执
写回项目；双方修改同一文件时保留编辑器未保存缓冲。`.git`、`node_modules`、`dist`、`build`、
`.angular`、`.vite`、`.cache` 和 `coverage` 不在同步范围，符号链接不会被遍历。
关闭底部面板保留进程；点击「停止」或切换项目会先保存终端文件变化，再销毁容器和服务预览。
终端源码沿用下方项目容量限制；停止后重新安装依赖，Git 操作继续使用源代码管理视图。

启动 WebContainer 与首次安装依赖需要网络。终端需要 COOP / COEP；当前 `serve` 已配置。
「运行」用哪种方式在设置的「运行方式」里选（保存在此浏览器），地址参数 `?runtime=` 只覆盖当前页面；
选「即时编译（esbuild-wasm）」时「运行」只刷新本地项目预览，不启动终端。尚未接入的方式在设置里显示为待接入；
vivari、Nodepod 要当前工作台来源配置了宿主源才可选（见下节）。
WebContainer 不支持原生 Node 扩展，不能据此保证任意 Nx / npm 仓库兼容。
商用宿主可通过 `BrowserWorkbenchOptions.webContainerApiKey` 传入官方授权；
授权要求见 [WebContainer 文档](https://webcontainers.io/enterprise)。
范围与验证见 [US-408](requirements/stories/US-408-browser-terminal.md)。

## 运行时宿主

WebContainer 以外的运行时（[vivari](https://github.com/maitrungduc1410/vivari) 与 [Nodepod](https://github.com/R1ck404/Nodepod)）
各自跑在**独占一个源**的宿主页 `/runtime-host.html` 里：工作台用隐藏 iframe（`allow="cross-origin-isolated"`）加载它，
握手后经私有 `MessagePort` 驱动文件系统、进程（含终端尺寸）与服务就绪事件。
宿主的 Service Worker 注册在自己的源上，不顶掉工作台的离线 Service Worker；项目代码与服务预览碰不到工作台的存储。

- **宿主源只来自部署配置** `src/runtime-hosts/hosts.ts`（运行方式 → 工作台来源 → 宿主源），不接受地址参数：宿主页能读到挂进去的项目文件。
  宿主页只接受表里对应工作台来源的连接，静态服务按同一张表设置 `frame-ancestors`；当前来源没有配置的运行方式在设置里不可选。
  本地对应关系：`localhost:4320`（`serve`）与 `localhost:4330`（验证脚本的生产构建服务）→ vivari `localhost:4331`、Nodepod `localhost:4332`。
  线上：`vscode.aiao.io` → vivari `vscode-vivari.aiao.io`（Pages 项目 `aiao-vscode-vivari`，部署见 [deploy/README.md](deploy/README.md#vivari-运行时宿主)）；
  Nodepod 仅内部评估，不上线。宿主与 aiao.io 其他站点同站，SameSite Cookie 挡不住宿主里项目代码发的请求：哪个 aiao.io 站点改用 Cookie 认证，要先重新评估。
- **构建** `pnpm nx run aiao-vscode:runtime-hosts`，产物在 `runtime-hosts/dist/<运行时>/`（git 忽略），来源与许可写在各自的 `NOTICE.txt`：
  - vivari：打包内核宿主页与预览容器页，把 `@vivari/core` 的 Worker 资源放到源根 `/assets/`、Service Worker 放到 `/sw.js`
    （去掉它放行 `/@fs/` 的一条规则：Angular 开发服务器的 Vite 客户端靠 `/@fs/` 导入 `env.mjs`，被放行成 404 就整体加载失败，
    保存后预览不刷新；规则写法变了构建会报错，见 `src/workbench/terminal/vivari-service-worker.ts`），
    并下载 `/vendor/{npm,pnpm,yarn,corepack}-pack.bin`（按 SHA-256 钉死在 `scripts/build-runtime-hosts.mjs`，与 `@vivari/core` 版本绑定，
    升级时要重新核对；下载缓存在 `node_modules/.cache/runtime-hosts/`）；
  - Nodepod：打包宿主页，复制预览 Service Worker `/__sw__.js` 与进程 Worker `/__worker__.js`。它的 `sideEffects` 声明只列了源码路径，
    打包时要忽略这份声明，否则浏览器宿主的注册会被摇掉。
- **服务** `pnpm nx run aiao-vscode:serve-runtime-hosts`（`serve` 已依赖）：按部署配置给每个本地宿主源起一个端口，带 COOP / COEP、
  `Cross-Origin-Resource-Policy: cross-origin` 与 `frame-ancestors`。线上的 Pages 用同一组响应头：部署配置里有线上宿主源的运行时，
  构建时在产物里生成 `_headers`，并用 `_redirects` 的 200 改写让 `/runtime-host.html`、`/preview-frame.html` 原样返回（不被 308）；
  组装都在 `src/workbench/terminal/runtime-host-pages.ts`。
- **服务预览**：vivari 的热更新隧道要求预览 iframe 的父窗口能直达内核，面板因此加载宿主源上的预览容器页 `/preview-frame.html`，
  由它嵌入 `/preview/<端口>/`；Nodepod 的预览走它自己的 Service Worker（WebSocket 经 BroadcastChannel 中转），面板直接嵌宿主源上的
  `/__virtual__/<实例>/<端口>`，预览里带 Nodepod 默认的水印链接。
- **终端**：两者都没有伪终端，「运行」不经 Shell，直接起安装、启动进程并自行回显命令行，`Ctrl+C` 结束前台进程。
  Shell 页签：vivari 用自带的 `sh`（提示符 `project$`，进程看到的尺寸固定为 80×24、`isTTY` 为假）；Nodepod 用它的 `NodepodTerminal`
  （提示符 `nodepod:/project$`，宿主给它接了一个只转发的 xterm，尺寸跟随工作台、`isTTY` 为真）。
  vivari 的文件系统持久化在宿主源的 OPFS，挂载项目前先清空 `/project`；它的 SDK 监听看不到进程写入，宿主在 VM 里常驻一个监听进程。
- **Nodepod 许可**：MIT + Commons Clause（`MIT WITH Commons-Clause`），**仅内部评估**，商用前需法务确认；许可全文随宿主产物分发在
  `licenses/nodepod.txt`。它运行时会从 cdn.jsdelivr.net、esm.sh 取 esbuild-wasm、rollup、lightningcss 等，从 registry.npmjs.org 取 npm 包。
- **vivari 里的包管理器不读写锁文件**：它在注册表元数据层把原生二进制包（esbuild、rollup、lightningcss）换成 WASM 版本，只改写元数据请求、
  不改 tarball 请求；锁文件钉着原生包的 tarball 与完整性哈希，沿用它就绕过了替换（Angular 模板的 `esbuild` 安装脚本报
  `Unsupported platform: linux wasm32`，npm 带原生 `package-lock.json` 同样如此），装好之后不带开关的 `pnpm add` 还会把 WASM 包换回原生包。
  所以宿主后端给 VM 里每个进程（「运行」与交互 Shell 一样）带 `npm_config_lockfile=false`（pnpm）与 `npm_config_package_lock=false`（npm）：
  按 `package.json` 重新解析，项目自己的锁文件不被读写，WASM 包的哈希也不会写进去（pnpm 会提示「A pnpm-lock.yaml file exists. The current
  configuration prohibits to read or write a lockfile」）。代价是冷装更慢（vite 模板约 3.5 → 8 秒，Angular + pnpm 约 25 秒）。
- **已知问题**（对比结果见 [US-409](requirements/stories/US-409-browser-runtime-comparison.md)）：Nodepod 装得上 Angular 模板，但它报告的
  Node 版本 v22.12.0 低于 Angular CLI 22 的要求，`ng serve` 拒绝启动。vivari 里 pnpm 运行脚本时每行输出出现两次（npm 不会）；
  每次调用 pnpm 都会打印 `pnpm store-alias patch did NOT apply to …/bin/pnpm.cjs`，这是误报——补丁函数对启动器小文件 `bin/pnpm.cjs`
  告警，真正的实现 `dist/pnpm.cjs` 已经打上，可以忽略。

单项目限制：2,000 文件、单文件 2 MiB、文件总量 20 MiB、ZIP 24 MiB；不支持符号链接、可执行位
和子模块。写入用仓库级 Web Lock 串行化，崩溃后先检查恢复日志，不误报写入成功。

Dockview 的 MIT 声明与 Codicons 的图标 / 字体 CC BY 4.0、代码 MIT 声明随 `assets/licenses/`
分发；Codicons 来自 Microsoft。Git WASM 的 GPL v2 + linking exception 声明随 `assets/git/COPYING`
分发。前端编译器与运行时的许可文本也包含在发布资源中。

## 验证

所有任务通过 Nx 执行：

```sh
pnpm nx test aiao-vscode --coverage
pnpm nx run aiao-vscode:verify-export
pnpm nx run aiao-vscode:verify-offline
pnpm nx serve aiao-vscode      # verify-* 需要一个运行中的应用
pnpm nx run aiao-vscode:verify-commands --url=http://127.0.0.1:4320/
pnpm nx run aiao-vscode:verify-save-preview --url=http://127.0.0.1:4320/
pnpm nx run aiao-vscode:verify-scm --url=http://127.0.0.1:4320/
pnpm nx run aiao-vscode:verify-docking --url=http://127.0.0.1:4320/
pnpm nx run aiao-vscode:verify-terminal --url=http://localhost:4320/
pnpm nx run aiao-vscode:verify-runtimes --url=http://localhost:4320/
```

`verify-export` 检查四类模板的仓外冻结锁安装、生产构建与 Chromium 交互；`verify-offline`
检查正式构建首次访问的请求、安装后缓存和四种模板的断网重开；`verify-commands` 检查键盘和标签生命周期；`verify-scm` 检查
暂存、提交、差异和丢弃；`verify-save-preview` 检查保存预览的功能与耗时，可用
`--functional-only` 仅跑功能；`verify-docking` 检查真实拖拽、保活与字体摘要。
原始报告保存在 `apps/aiao-vscode/benchmarks/browser-workbench-*.json`。

终端可在生产构建上独立验收：先运行 `pnpm nx build aiao-vscode`，再运行
`pnpm nx run aiao-vscode:verify-terminal --production`。脚本会临时启动带 COOP / COEP 的本地静态服务，
验证真实 npm / pnpm 安装、文件双向同步、服务预览、Ctrl+C、项目切换和进程释放。
本机没有 Playwright 自带的浏览器时加 `--channel=chrome` 改用系统 Chrome（`verify-runtimes` 同样支持）。
加 `--runtime=vivari` 或 `--runtime=nodepod` 用同一套断言验另一种运行方式（`--templates=` 选「运行」要跑的模板，`--out=` 改报告路径，
免得覆盖 WebContainer 的报告）；`--production` 的静态服务固定在 `localhost:4330`，验独立源运行时时脚本还会自己起宿主服务（要先构建 `runtime-hosts`）。

运行方式对比（[US-409](requirements/stories/US-409-browser-runtime-comparison.md)）：`verify-runtimes` 对每种运行方式 × 四个模板
测本地预览、运行到服务页、改动生效与停止后再运行的耗时，以及下载量和浏览器进程内存，
默认每格 3 次取中位数，报告写入 `benchmarks/browser-workbench-runtimes.json`。可用 `--runtimes=`、`--templates=`、
`--repeat=` 缩小范围，`--out=` 改报告路径。跑 vivari、Nodepod 时 `--url=` 模式要求宿主服务已在运行（`serve` 会带起），`--production` 模式脚本自己起。
页面级内存会把同站宿主 iframe 与 Worker 的共享内存算进来，跨运行时比较以浏览器进程树 RSS 为准。
