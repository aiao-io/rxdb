# 2026-12-05 本机复验

基线：`f1c8f85eb`（开始复验时工作区干净），macOS 27.2.1（26B131）、arm64、Node 26.12.0。此次不发布，不更改正式安装、本机网络或已有工作区。

## 当前工作树产品聚合与预检

[串行产品聚合与冻结摘要](product-verify-cursor-dock.json)：Web 单测 2948 项、默认 Chromium 67 组、真实 Docker 浏览器 10/10、宿主页 5/5（含 US-214 AC#14），聚合退出 0。独立 Brotli 冷启动初测 P95 3019 ms（30 次）高于 3000 ms；同摘要后续两轮为 2886 和 2861 ms，严格门禁退出 0。[三组原始计时与摘要](launch-latency-cursor-dock-recheck.json)。仍未发布。

## 远程终端与 Dock 回归

[红绿和浏览器追踪](terminal-cursor-and-dock-focus-regression.json)记录首条命令丢失、TextEdit 关闭后焦点被抢两项缺陷；上游隔离树与实际工作树产物分开登记。

[Aiao Code 独立访问](aiao-code-standalone-overlay-boundary.json)补齐 US-413 的非嵌入条款：当前 Aiao Code 正式构建通过 3 条独立访问 Chrome 用例及 11 条启动/嵌入边界单测；这不是编辑器的局域网计时结果。

[编辑器本机延迟复验](aiao-code-editor-render-latency-recheck.json)验证了冲突保留草稿时不产生编辑器刷新样本；CodeMirror 实际文稿更新 30 次，P95 269.91 ms（门槛 300 ms）。 [新增文件、删除和切项目重放](aiao-code-fake-overlay-project-switch.json)用真实 Chromium、OPFS 和 CodeMirror 验证，独立 30 次 P95 158.07 ms；这不是 LAN 计时。

[编辑器 LAN 探针的回环分段](aiao-code-lan-editor-phase-trace.json)保留隔离原型、票据续发修复、本机回环及实际工作树取样。实际工作树 30 个样本 P95 899.73 ms，超过 500 ms；真实双机仍未运行。

[隔离上游预合并](isolated-upstream-premerge.json)另定位了 Podcasts 详情返回按钮的可见文案与无障碍名称不一致。修复后定向 Axe 与键盘探针通过；没有把隔离产物计入当前分支交付。

## 对齐同一 Web 构建的 Windows x64 更新候选

[NSIS `0.1.1` → `0.1.2`](windows-native-current-candidate-pair.json)已完成交叉构建和解包，核对 x64 内嵌应用、版本、隔离标识和卸载保护；同一前端也用于最新 macOS 断网候选。尚未在 Windows 运行或正式签名。

## macOS 安装候选

- `pnpm nx run-many -p aiao-desktop-tauri -t test test-native --parallel=1`：原生 Rust 19 项通过；打包测试 8 项通过（本地缓存）。
- `pnpm nx run aiao-desktop-tauri:tauri-candidate -- --isolated`：构建调试候选 0.1.0，未执行发布签名，应用标识 `io.aiao.desktop.workspace-test`。
- 从只读 DMG 复制候选，在临时 HOME 启动。安装前后二进制 SHA-256 相同。相同宿主禁网配置下，普通回环请求可连接，禁网对照返回 `curl` 退出码 7。候选进程在禁网下初始化并重开成功。[首次启动](macos-install.json)
- 初始化已有 26 条文件记录时以 `SIGKILL` 中断，之后完成标记仍为零。重试与再次重开均为 184 条文件记录、94 个文件体、一条完成标记，SQLite `quick_check` 均为 `ok`，文件记录摘要一致。后续两次进程由探针以 `SIGTERM` 清理，不计作原生菜单退出验收。[中断与恢复](macos-interrupt.json)

以上是本机安装候选和宿主禁网测试，不代表整机断网、正式签名包、系统界面替换中断或 Windows 实机通过。

另在独立空 HOME 做了[整机断网取证的联网对照](macos-offline-collector-rehearsal.json)：保存并重开文稿后，两份工作区快照完全相同；留给真正断网首启的 HOME 未动。

本机补上 [macOS 候选的 ad-hoc 包完整性](./macos-candidate-adhoc-integrity.json)：此前只有内部 Mach-O 带签名，整个 `.app` 不能通过严格校验；新候选严格校验通过，篡改图标会被拒绝。已在独立空 HOME 联网启动、退出并重开，两个工作区快照完全相同；门禁仍不把该包视为官方信任的发行物。

[入库的断网取证工具](macos-offline-kit-reproducibility.json)用已核验候选验证了联网拒绝、篡改拒绝和两库只读快照。按通过聚合的 Web 摘要重打的 [macOS `0.1.2`](macos-offline-kit-current-candidate.json) 已暂存并通过严格包完整性检查；联网对照被拒绝，HOME 仍为空。仍未实施整机断网首启。

[保留故障时重开](macos-workspace-import-fault-reopen.json)：原生备份导入遇到写权限拒绝或实际低空间时，先不修复，正常退出重开并读回原稿；两个 SQLite 库、184 条文件记录和 94 个文件体均通过复核。恢复条件后重试并重启，可读回导入的正文，旧工作区仍完好。

[系统 WKWebView 复验](macos-wkwebview-current-recheck.json)在回环 HTTP 通过活动代际的 Finder 写入、重开、备份拒收与恢复。没有 Tauri 原生桥的自定义协议探针仍未进入 Finder，整组备份诊断未通过；不能替代安装包验收。

## macOS 保留工作区恢复失败与重试

候选包移走并装回后，隔离登记库拒绝清除恢复标记时，应用明确报错并保留入口；撤销故障后在同一进程重试，打开原文稿，下次启动不再提示恢复。两库快检通过，186 条文件记录、96 个文件体和浅色设置保持不变；原生回归 21/21。[故障、重试与校验记录](macos-retained-workspace-retry.json)

## macOS Finder 新装真实中断与重试

用原始 DMG 的只读限速挂载，Finder 实际写了 8 MiB 后切断源读取。系统报错且没有留下半安装包；同一映像、同一目标目录重试成功，候选正常启动和退出。[原始证据](macos-finder-fresh-copy-interrupted.json)

## macOS Finder 新装候选

从只读 DMG 用 Finder 粘贴到空目录，并以空工作区启动。探针在写入过程中发起源映像强制推出，但复制先完成，不能算中断验收。[证据](macos-finder-clean-install.json)

## macOS 本地运行时边界

空白工作区首次登录后 Finder 可见，计算器实际结果为 `3`。原生终端缺共享内存时给出 Chrome 网页版路径，没有已登记远程目标时提示先登记。没有把本地运行时缺失冒充为连接成功；设备未断网。[实测记录](macos-native-host-boundary.json)

## macOS 工作区访问故障与进程独占

- 当前隔离安装候选在临时 HOME 的工作区权限设为 `000` 后，原生窗口明确显示 `Permission denied`，提示保留数据、检查权限并重新载入，没有抹除入口。还原权限后退出重开，可再次进入登录界面。本轮没有验证仅按「重新载入」能否恢复。
- 第一进程仍持有同一工作区时启动第二进程，第二窗口报告已有实例占用，不会同时写入。退出两进程后重开成功。前后 SQLite 库和登记库的 `quick_check` 均为 `ok`，184 条文件记录与 94 个文件体的摘要一致。[原生窗口文本和磁盘摘要](macos-workspace-faults.json)
- `pnpm nx run-many -p aiao-desktop-tauri -t lint test test-native --parallel=1 --skipNxCache` 通过：打包与发布清单 8/8、Rust 19/19，Tauri ESLint 无告警。

## macOS 工作区同进程重试

- 通过原生窗口无障碍控件实点「重新载入」：旧包仍显示权限错误，新包在恢复目录权限或释放工作区锁后，原进程均回到登录页，进入桌面后 Finder 和 Dock 可用。三次测试前后的文件记录、文件体摘要和 SQLite 快速检查一致。[旧包与新包对照](macos-workspace-reload.json)
- 新增 Rust 锁占用重试用例，确认失败可重试、成功后复用同一个工作区。原生测试 20/20；Web 样式请求复用、失败重试和原生存储定向测试 12/12。Web 类型检查及 Web、E2E、Tauri lint 通过。Web `deploy --dry-run` 检查 477 个文件和托管响应头，不新建项目、不上传。

## macOS 候选包低空间导入

通过系统 Open 面板选取合成浏览器备份，只填充隔离的 64 MiB HFS+ 镜像。导入失败时提示释放空间，原代际和文件摘要不变；清理填充文件后，在同一进程重试并重开读回文稿。[原始证据](macos-workspace-import-retry.json)

## macOS 当前安装候选导出与浏览器回读

磁盘工具经系统 Save 面板导出 1,438,547 字节到工作区外；第二次取消没有新增文件。清单、数据库归档与 96 个文件体校验通过。全新 Chromium 配置显式导入，确认页识别 `tauri://localhost`，重开后保留原生文稿字节和外观。[原始证据](macos-native-backup-export-return.json)

## macOS 浏览器与安装版工作区双向隔离

有界面 Chromium 与隔离 Tauri 候选同时运行，各自创建文稿并保留不同的外观设置。两端各自重开并读回正文；浏览器没有安装版文稿，安装版 SQLite 没有浏览器文稿的记录。磁盘工具区分两端数据范围，原有安装版文稿摘要不变。[重开与落盘证据](macos-browser-workspace-isolation.json)

## macOS 原生文件面板拒绝坏备份

在当前 Tauri 候选中用系统 Open 面板选取四种坏包：截断、非法路径、比 256 MiB 多 1 字节、不同数据版本。四份均在恢复确认前被拒绝，提示从重新导出、缩小备份到匹配客户端版本。有效对照显示浏览器来源和恢复确认，随后取消。正常退出和重开后 SQLite 快检通过，活动指针、31 张数据表的校验摘要、95 个文件体及深色偏好均未变化。[原生错误与工作区快照](macos-invalid-backup-native-panel.json)

## macOS 候选包导入中断与恢复

用系统 Open 面板导入备份，在暂存库和文件体落盘、活动指针未切换时强制终止。重开清理暂存并保留原工作区；用同一备份原地重试，正常退出再登录后在 TextEdit 读回文稿。只操作隔离 64 MiB HFS+ 测试卷，测试卷已卸载。[磁盘快照与文稿摘要](macos-workspace-import-interrupted.json)

## macOS 更新签名拒绝、重试与退出协商

改动安装包一个字节后，原生验签拒绝且未写出文件；重试正确包后通过。更新退出取消保留未存储草稿，确认存储退出后可用原版本读回。[原始证据](macos-update-rejection-and-exit.json)

## macOS 候选包回环 HTTPS 更新演练

隔离版 `0.1.0` 从回环 HTTPS 检查、下载并验签 `0.1.1`。用下载的 DMG 替换临时安装，登录读回原文稿；文件记录、文件体摘要及 SQLite 检查通过。不替代官方更新源和平台发行签名。[原始证据](macos-update-rehearsal.json)

## macOS Finder 替换前取消与升级偏好

从同一只读 DMG 通过 Finder 向临时目录粘贴新版，在同名确认框选「停止」。旧版和隔离工作区未变，旧版正常重开读到原文稿。随后手动暂存并替换为新版，原文稿和旧版设置的深色外观仍在，SQLite 检查通过。本轮没有在 Finder 开始复制后中断。[系统确认与设置证据](macos-finder-replacement-cancel.json)

另在隔离目录从同一 DMG 暂存新版，确认新版可执行文件已写入 1,987,584 字节且还未写到尾部时终止复制进程。旧版文件摘要不变，可正常重开。清理残件、从同一 DMG 重试后，新版也能打开原稿，两次均正常退出，工作区库与文件体摘要始终一致。此路径未在 Finder 中原地覆盖。[暂存复制中断与重试](macos-staged-replacement-interrupted.json)

另一次隔离替换测试只观察到最终是完整的 `0.1.1`、工作区快照不变；未记录替换确认及写入中断。HTTP 映像副本启动遇 Gatekeeper 提示，未放行。该项不是中断恢复通过。[复核与限制](macos-finder-replacement-attempt.json)

在另一隔离目录实际观察到 Finder 把替换包写到 8 MiB；断开只读源后，原目录既无旧版也无半包。用相同 DMG 手工重装可打开旧文稿，深色偏好和两库摘要不变。这验证了工作区恢复，**未通过旧版保留**。[实际中断与重装](macos-finder-replacement-interrupted.json)

在 Finder 把新版复制到独立暂存目录时再次实际中断（写入 8 MiB、Finder 返回 `-36`）。原安装路径的 `0.1.0` 不变且可打开原稿；核对同一 DMG 后从另一暂存路径运行 `0.1.1`，也能读回原稿。两库快检、185 条文件记录与 95 个文件体摘要均一致。仅隔离调试候选，不含正式签名复验。[Finder 暂存与手工重试](macos-finder-staged-copy-retry.json)

## Windows x64 双版本候选

用同一份正式模式 Web 构建生成 Windows NSIS `0.1.0`、`0.1.1`，解包核对 x64 程序、PE 版本和隔离应用标识。仅隔离候选允许覆盖版本，Tauri 打包测试 9/9、lint 通过。未在 Windows 运行，没有发行签名。[产物与 SHA-256](windows-x64-nsis-upgrade-pair.json)

## 本机网关与工作树回显

- `aiao-desktop:gateway-browser-test` 10/10，`aiao-desktop:gateway-overlay-host-test` 3/3；Chromium 159.0.8154.6，无跳过。
- 本机模型替身经 SDK 到界面，30 次文本增量 P95 2.14 ms，30 次确认卡 P95 20.22 ms。工作树捕获到浏览器回显的 P95 上界 120 ms。
- Chromium 与真实 Docker PTY：30 次按键回显 P95 59.04 ms、30 次命令输出 P95 45.66 ms；网关重启后回收旧容器，旧输出仍可查，同地址重新配对成功。
- `aiao-desktop:gateway-shell-verify` 首轮因默认提示符不匹配超时；探针指定提示符后，以相同 Alpine 镜像通过。验证非 root、无网络路由、无有效 capabilities、seccomp、根只读、工作目录可写、缩放、Ctrl+C 与顺序输出。[原始数据](gateway-local.json)

- `aiao-desktop:gateway-overlay-recovery-test` 首轮 4/5：超限提示已更新，测试仍匹配旧文案；对齐断言后复跑 5/5。恰好 512 KiB 的文本按字节数与 SHA-256 校验，超限一字节保留元数据且禁止预览。

本机模型替身与回环网络不能替代真实账号或双物理机 LAN 采样。

## 当前 Web 候选发布预检

`deploy --dry-run` 检查已构建的 477 个文件；归档按相对路径排序的全文件 SHA-256 清单摘要，以及入口、SW 和托管配置的独立摘要。没有新建项目或上传。[候选指纹](web-release-current-preflight.json)

`main-UOEFY5E5.js` 另通过本机双域隔离、线上 Aiao Code 嵌入、首屏字节与 dry-run。两份产物仅 `ngsw.json` 的生成时间不同，资源哈希表一致。[新候选预检](web-release-overlay-preflight.json)

对既有生产版以旧版已知摘要复验：普通 HTTP 两域一致，Chromium 自定义域接收的仍是带 Web Analytics 注入的变体，严格检查退出 1。未改边缘配置，未上传新版。[只读复验](web-release-production-edge-recheck.json)

## 线上 Web 直连本机网关

使用本机有界面的 Google Chrome 158.0.8127.108 和一次性浏览器配置，从真实 `https://desktop.aiao.io/` 正常开机进入桌面；不替换线上响应、不加安全绕过参数。网关以 `https://desktop.aiao.io` 为精确允许来源，仅监听 `127.0.0.1`。

- 默认浏览器权限未修改，前后均为 `prompt`；本次配对未需手动授权。另一次独立探测通过自动化将站点权限设为 `denied`，错码请求仍到达回环网关并返回 401。这个结果不外推至其他浏览器、版本或局域网地址。
- `OPTIONS /pair` 返回 204，错码返回 401，有效一次性码返回 200，`/chat` 升级为 WebSocket（101）。真实 Agent SDK 连接本机模型替身，桌面显示回复与用量。
- 连接存续时再次兑换同一配对码返回 401；网关撤销后 WebSocket 关闭，桌面返回配对界面，旧码仍被拒。其他来源访问会话接口返回 403。

[线上回环验收记录](production-web-loopback.json)。未配置真实模型密钥，未验证异机 LAN、Aiao Code 回显或其他浏览器。测试网关与临时浏览器配置已清理，未发布。

## Web 启动性能

`pnpm nx run aiao-desktop-e2e:measure-launch-latency --parallel=1 -- --brotli`：各 30 次冷启动和计算器热打开，P95 分别为 2865 ms 和 50 ms，冷启动通过 3000 ms 门槛。优化前的生产构建有两条预算告警：首屏 initial 超 14.51 kB、Terminal 组件样式超 1.26 kB。[原始采样](launch-latency.json)

优化后，静态闭包从 1,314,514 B 降至 1,228,130 B，按文件 gzip 减少 20,600 B；独立统计的 SQLite 开机链体积不变。Finder 仍在开机阶段预热，静态闭包减量不等于首次可用前总流量减量。终端 CSS 在打开窗口时请求。现有两条构建预算无告警，九个定向冒烟组通过；同一产物的 30 次冷启动 P95 为 2,946 ms，30 次 Calculator 热打开 P95 为 51 ms。未改变 PWA 预缓存承诺，也未发布。[字节对照、红绿回归和原始采样](first-load-budget.json)

最终候选 `main-2V3BIH5Q.js` 在产品门禁后独立复测，各 30 次样本，冷启动 / Calculator 热打开 P95 为 2,889 / 50 ms。[结果与原始样本](launch-latency-current-candidate.json)

## SQLite worker 归因与字节门禁

构建模块表和 Chromium 中英各三次冷启动排除了备份恢复 worker；`compare-initial` v3 只统计连库专用 worker 的依赖。相同产物的计量变化不是流量优化。99 条 E2E 单测、lint 与五组 Chromium 冒烟通过。[逐文件与门禁证据](sqlite-worker-attribution.json)

[US-013](../../stories/platform/ADESK-US-013-first-load-byte-gate.md) 固定基线复验：当前候选的四项字节检查通过；只扩大静态样式或开机中文目录时，各自的原始与 gzip 字节检查失败，另一组不受影响。[退出码与变体摘要](first-load-byte-gate.json)

## 磁盘工具文案不占开机链

固定基线 v3 对照的唯一区别是中文目录新增磁盘工具权限提示；原开机链超 126 B（gzip 32 B）。改用按需功能目录后，开机链比原基线少 265 B（gzip 75 B），静态首屏与开机链四项均通过。面板与目录定向 15 项通过，含三种语言标记下的权限恢复文案。[原始比较值和文件摘要](boot-catalog-boundary.json)

## PWA 安装信号与真实离线首次打开

普通 Chromium 标签页没有请求或缓存计算器。注入 `appinstalled` 后，正式代码通过真实 Worker 缓存 desktop 清单 342 项，补存 Worker 接管前已下载的默认壁纸，不预取 vendor/assets；随后断网首次打开计算器，Worker 提供脚本，`1 + 2 = 3`，图标、原数据与同源更新均通过。移除事件监听或把 desktop 改为 Worker 自动预取的两份变体均按预期失败。PWA、运行时懒加载与离线资源三组 54 项通过；未做系统安装或发布。[逐项结果和正反对照](pwa-install-cache.json)

在隔离的带界面 Chrome for Testing 配置中实际登记 PWA 并打开独立窗口。关闭测试源站和浏览器后，用原配置重新启动，独立窗口走正常登录，不联网也能首次打开计算器并读回原数据。卸载隔离 PWA 后再次启动被拒绝。此项不验证 macOS 应用快捷方式或浏览器的安装确认框。[浏览器安装与独立窗口复验](pwa-standalone-reopen.json)

## 收尾门禁

当前候选产品 `verify` 串行复跑通过 78 个任务，67 组 Chromium 默认冒烟及两个独立组通过；Web 2,940 项单测、网关宿主页 3/3。网关浏览器中的两项真实 Docker 用例需显式启用，另有本机证据。[完整结果](product-verify-current.json)

`pnpm nx run-many -p aiao-desktop -t requirements-check requirements-test lint gateway-test gateway-overlay-host-test --parallel=1` 通过。需求测试 7/7，产品 ESLint 无告警，网关行／分支／函数覆盖率分别为 94.92%／89.19%／90.95%，清理未用参数后宿主页浏览器复验 3/3。

## Web 发布浏览器门禁

当前候选在隔离 Chromium 上通过双向数据隔离 14/14，并与真实线上 Aiao Code 组合通过 9/9。旧生产入口被候选摘要门禁拒绝；自定义域名存在针对 Chromium 请求的 Analytics 注入。没有发布或修改边缘配置。[候选、生产反证与边缘差异](web-release-browser-gate.json)

## macOS 跨版本工作区独占

`0.1.0` 占用隔离工作区时，`0.1.1` 有明确错误；正常退出旧版后，新版在同一进程重新载入并读回原文稿。两库快检及业务文件摘要一致。此项不是系统替换中断验收。[原生界面及磁盘记录](macos-native-version-handoff.json)

## 原生发行地址规则

用同一份已签名的演练 DMG 对照：修复前空 `#` 地址误生成清单，修复后拒绝且不写清单；查询值中的 `%23` 正常通过，摘要不变。[真实产物及回归](native-release-url-contract.json)
