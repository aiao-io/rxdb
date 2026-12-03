# ADESK-US-214 工作区未提交变更回显与提交清理验收记录

[用户故事](../stories/application/ADESK-US-214-working-tree-overlay-sync.md)

AC#1～#3、#14 已通过正式桌面和真实 Git 工作树验证。远端提交后重开仍可读取上次保存的元数据，等本地分支就绪后再清理。[捕获、载荷与备份实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#7 已验证两端分别先提交修改与删除。对于本地先提交的删除，桌面要求共同基线对应的本地祖先提交跟踪过该路径，并且当前提交树已经移除它。[双向交接实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#4、#5、#8 已用两个网关进程和重载后的正式桌面验证。核对了离线期间连续改写、重连后的最终哈希、本地独有提交、清理抑制和新内容重新出现。AC#13 已验证等待本地提交期间保持文本预览，工作台手动 Pull 后预览与对应行一起清理。Aiao Code 编辑器的注入移除仍待联验。[重启实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#10 已用正式 Chromium 验证文本预览。64 KiB 区间可拼接还原跨边界的 UTF-8 字符，512 KiB 完整返回。大一字节的文件保留元数据，并显示预览上限。整文件交接策略等待 Q9。[边界实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#11 先前本机 30 次采样的 P95 为 103 ms。与全仓门禁同跑的一组 P95 为 836 ms，高于 500 ms 门槛。另取本机 30 次样本测得 P95 为 138 ms。最近一次在浏览器前后分别采集网关时钟，30 次样本的 P95 保守上界为 130 ms。局域网采样待完成。[延迟记录](../evidence/2026-12-02/overlay-pairing.txt) · [校时原始样本](../evidence/2026-12-02/overlay-clock-calibration.json)

AC#15 已用真实 Git 工作树和本机 Chromium 验证 HTTPS 与 SSH origin 匹配、切换分支、重新检查及全程零 GitHub 请求。远端 push 后仅手动 Fetch 会查询上游，工作台完成 Pull 后才清理改动行与删除行。AC#12 已验证本地先提交并 Push 后，远程仍保有原工作树改动，远程 Pull 后路径保持清理态。[配对实测](../evidence/2026-12-02/overlay-pairing.txt)

AC#16 已验证本地工作树入口、克隆窗口和两个登记分支的离线读取。真实 Claude SDK 使用回环模型夹具，在选定空目录实际克隆后创建未推送提交。正式 Chromium 登记新的仓库、分支和 HEAD，并预填克隆窗口。真实授权设备及编辑器注入仍待验收。[工作台入口实测](../evidence/2026-12-02/overlay-pairing.txt)

提交清理以真实 git 提交与重启场景验证。AC#9 与 [US-413](../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) 同一交付批次（214 阶段 C）联合关闭：US-413 侧用假 overlay 通道独立验收，真实端到端证据只在本故事的 AC#9。

2026-12-02 已在 Aiao Code 的 Chromium 假通道验证 AC#6 的编辑器裁决和 AC#9 的文件树与编辑器更新。真实 OPFS 工作区保留本地草稿和远程候选，采纳远程版后可以重载读回。工作台接收事件到编辑器显示的本机 P95 为 253.57 ms，共 30 次。桌面网关、仓库身份传递、工作树写入范围和跨机仍待联合验收。[工作台验收](../../../apps/aiao-vscode/requirements/stories/US-413-remote-code-echo.md) · [原始采样](../evidence/2026-12-02/editor-remote-loopback.json)

同一假通道已复验重载后补齐断线期间的新版本，保存记录不包含远程文件体。更换配对或出现本地修订和暂存改动时，远程候选不会自动覆盖本地文件。实测仍不代替 AC#6、#9 的桌面接线验收。[重连采样](../evidence/2026-12-02/editor-remote-reconnect.json)
