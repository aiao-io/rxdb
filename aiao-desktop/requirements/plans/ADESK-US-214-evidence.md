# ADESK-US-214 工作区未提交变更回显与提交清理验收记录

[用户故事](../stories/application/ADESK-US-214-working-tree-overlay-sync.md)

AC#1～#3、#15 已通过正式桌面和真实 Git 工作树验证。远端提交后重开仍可读取上次保存的元数据，等本地分支就绪后再清理。[捕获、载荷与备份实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#7 已验证两端分别先提交修改与删除。对于本地先提交的删除，桌面要求共同基线对应的本地祖先提交跟踪过该路径，并且当前提交树已经移除它。[双向交接实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#4、#5、#8 已用两个网关进程和重载后的正式桌面验证。核对了离线期间连续改写、重连后的最终哈希、本地独有提交、清理抑制和新内容重新出现。AC#14 已验证等待本地提交期间保持文本预览，工作台手动 Pull 后预览与对应行一起清理。Aiao Code 编辑器的注入移除仍待联验。[重启实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#10 已用正式 Chromium 验证文本预览。64 KiB 区间可拼接还原跨边界的 UTF-8 字符，512 KiB 完整返回。大一字节的文件保留元数据，并显示预览上限。[边界实测](../evidence/2026-12-02/overlay-pairing.txt)

2026-12-03 已用真实网关宿主页完成 AC#9 与 AC#10 的端到端验收（`nx run aiao-desktop:gateway-overlay-host-test`，2/2 通过）：桌面编码窗口按配对项目换发一次性宿主票据并经 Orbit 推给工作台；工作台嵌网关宿主页（iframe + MessagePort，跨源嵌入所需的 CORP + COEP credentialless 头与 LNA 放行均实测验证）；宿主页凭票据接入网关 WS，拉取快照并经 watch 增量把远程未提交改动注入 Aiao Code 文件树与编辑器（edit.txt 出现于树与第二编辑器组，远端改写「remote draft v2」经 watch 增量递送，不重开窗口）。超 512 KiB 的 big.bin 在桌面行显示「This file exceeds the 512 KiB overlay limit. Its contents were not synchronized; the metadata stays visible.」，工作台问题面板提示「远程文件超过 512 KiB 传输上限，未注入」，文件不进树、无截断内容。验收中修复的真实缺陷：宿主页端口缺 `await wire.ready`（把 Promise 当 ready 对象比较来源，票据全部误拒）、宿主页 readBytes 误用 Node Buffer（浏览器无 Buffer）、票据被拒后工作台无限重试同一张已消费票据（现改为等桌面推新票据）、网关在 ready 前关闭时宿主页永久挂起（现转明确失败）。[端到端用例](../../gateway/browser/overlay-host/echo.spec.mjs) · [工作台回显源](../../../apps/aiao-vscode/src/workbench/gateway-overlay-source.ts)

AC#11 本机档先前本机 30 次采样的 P95 为 103 ms。与全仓门禁同跑的一组 P95 为 836 ms，高于 500 ms 门槛。另取本机 30 次样本测得 P95 为 138 ms。最近一次在浏览器前后分别采集网关时钟，30 次样本的 P95 保守上界为 130 ms。AC#12 局域网档的采样脚本按生产拓扑通过 2026-12-04 本机冒烟（30 次样本 P95 74.48 ms，阈值 1 s），脚本本身已就绪；两机真实局域网采样待按套件执行。[延迟记录](../evidence/2026-12-02/overlay-pairing.txt) · [校时原始样本](../evidence/2026-12-02/overlay-clock-calibration.json) · [采样冒烟](../evidence/2026-12-04/lan-latency-smoke.txt)

AC#16 已用真实 Git 工作树和本机 Chromium 验证 HTTPS 与 SSH origin 匹配、切换分支、重新检查及全程零 GitHub 请求。远端 push 后仅手动 Fetch 会查询上游，工作台完成 Pull 后才清理改动行与删除行。AC#13 已验证本地先提交并 Push 后，远程仍保有原工作树改动，远程 Pull 后路径保持清理态。[配对实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#17 已验证本地工作树入口、克隆窗口和两个登记分支的离线读取。真实 Claude SDK 使用回环模型夹具，在选定空目录实际克隆后创建未推送提交。正式 Chromium 登记新的仓库、分支和 HEAD，并预填克隆窗口。真实授权设备及编辑器注入仍待验收。[工作台入口实测](../evidence/2026-12-02/overlay-pairing.txt)

提交清理以真实 git 提交与重启场景验证。AC#9 与 [US-413](../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) 同一交付批次（214 阶段 C）联合关闭：US-413 侧用假 overlay 通道独立验收，真实端到端证据只在本故事的 AC#9。

2026-12-02 已在 Aiao Code 的 Chromium 假通道验证 AC#6 的编辑器裁决和 AC#9 的文件树与编辑器更新。真实 OPFS 工作区保留本地草稿和远程候选，采纳远程版后可以重载读回。工作台接收事件到编辑器显示的本机 P95 为 253.57 ms，共 30 次。桌面网关、仓库身份传递、工作树写入范围和跨机仍待联合验收。[工作台验收](../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) · [原始采样](../evidence/2026-12-02/editor-remote-loopback.json)

同一假通道已复验重载后补齐断线期间的新版本，保存记录不包含远程文件体。更换配对或出现本地修订和暂存改动时，远程候选不会自动覆盖本地文件。2026-12-03 经真实网关宿主页链（`gateway-overlay-host-test` 的 AC#6 用例）完成桌面接线验收：工作台本地缓冲改为「local draft」后，远程端再改出「remote draft v2」，状态栏出现「远程冲突 (1)」，裁决对话框同时展示本地与远程双方内容，采纳远程版本后编辑器读出远程内容、冲突清空。[重连采样](../evidence/2026-12-02/editor-remote-reconnect.json)

2026-12-05 同机回环复跑 LAN 套件，按唯一捕获标识核对 30 次真实 Git 工作树扫描与桌面行刷新，P95 为 64.83 ms（阈值 1 s）。仅核对桌面行，不替代 Aiao Code 编辑器或 AC#12 异机验收。[原始样本与校时](../evidence/2026-12-05/lan-latency-loopback-onrender.json)

2026-12-05 补验 AC#14 的正式桌面与 Aiao Code。远端提交、推送且桌面只 Fetch 时，编辑器仍持有 `edit.txt` 和 `delete.txt` 的回显。复现手动 Pull 显示成功、实际仍有两项未提交的缺陷。修复后，只有本地 HEAD 仍在共同基线、暂存区未改且合并结果与已推送的上游树完全一致，才允许在 Pull 时将这些路径纳入提交；暂存、分叉和无关文件三个反例不会触发。重跑读到本地新 HEAD、空的 Git 改动列表以及桌面回显行已清理。Aiao Code 显示已提交的修改和删除、保留无关未保存草稿，但仍保留两个路径的注入记录，AC#14 尚未通过。[正式产物与阶段结果](../evidence/2026-12-05/overlay-pull-editor-head-recheck.json) · [端到端复现](../../gateway/browser/overlay-host/pull-editor.spec.mjs)

随后在双正式构建补验 AC#14：Aiao Code 的工作区路由此前未转发 `readHead`，现只对绑定项目转发；网关路径退出 overlay 不再被当作文件删除。仅 Fetch 时原 HEAD 和两个注入路径不变；手动 Pull 后本地 HEAD 前进，Git 工作树无改动，已提交的修改摘要和删除分别匹配，桌面行与编辑器归属均清空，同时保留未保存的 README 草稿。

同一套件补验 AC#17：真实 Claude SDK 通过回环模型夹具执行克隆，在远程保留未推送提交。桌面从已发布分支导入工作树，Aiao Code 能读原 README，但已提交到远程、未发布的文件没有进入本地工作树。之后未提交的 README 编辑正常回显；只在远程提交时仍保留回显，本地也提交同内容后才清理桌面行和编辑器归属。宿主端到端 5/5；两条用例都已纳入 `gateway-overlay-host-test`。未发布、未覆盖真实外网或异机 AC#12。[双构建指纹与实测结果](../evidence/2026-12-05/overlay-commit-cleanup-dual-build.json)

`main-5RXSB3KH.js` 的实际工作树复验也通过 AC#14：等待提示可见，仅 Fetch 后仍在原 HEAD 并保留两条回显；Pull 后本地提交树的修改摘要、删除与干净工作树均匹配，桌面行与编辑器注入归属清空，README 草稿保留。验收行已关闭，AC#12 双机计时和阶段 C 依赖不因此关闭。[同指纹复验](../evidence/2026-12-05/aiao-code-lan-editor-phase-trace.json)

AC#14 已用桌面和 Aiao Code 的正式构建、真实网关与独立的 Git 工作树复验：看到等待提示后仅 Fetch，本地 HEAD 与回显不变；手动 Pull 后，按本地提交树核对修改与删除，清理覆盖行和编辑器注入，不影响无关草稿。[双构建复验](../evidence/2026-12-05/aiao-code-lan-editor-phase-trace.json)。AC#12 仍需真实双机校时采样，阶段 C 的依赖保持不变。

2026-12-06 用当前入口 `main-6JRYQMC3.js` 与正式 Workbench 构建重新执行，宿主页联验 5/5。仅 Fetch 的两个回显路径与原 HEAD、手动 Pull 后的新 HEAD 均已留存；桌面行、编辑器回显归属和无关未保存草稿分别核对。不关闭 AC#12 或阶段 C 的依赖。[当前候选回执](../evidence/2026-12-06/current-web-candidate-targeted-verification.json)。
