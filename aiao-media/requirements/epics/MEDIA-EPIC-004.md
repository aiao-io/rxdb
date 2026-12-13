---
id: MEDIA-EPIC-004
status: In Progress
startDate: 2026-10-01
targetDate: TBD
owner: TBD
---

# 本地优先与跨设备同步

## 愿景

应用数据（草稿、作品、任务）首先可靠落在本地；注册平台账号后通过统一的平台 Supabase 在多台设备间同步。

## 目标

- [x] 浏览器本地草稿、图片与配置可靠持久化（[MEDIA-US-301](../stories/local-first/MEDIA-US-301-browser-persistence.md)）
- [x] 账号 + Supabase 同步与冲突处理（[MEDIA-US-302](../stories/local-first/MEDIA-US-302-draft-sync.md)）

- [ ] 平台账号与同步管理（[MEDIA-US-303](../stories/local-first/MEDIA-US-303-sync-targets.md)）
- [ ] 图片原文件上传、跨设备取回与失败/删除恢复（[MEDIA-US-305](../stories/local-first/MEDIA-US-305-supabase-image-sync.md)）
- [ ] 后台服务 AiaoRX 双向同步（[MEDIA-US-306](../stories/local-first/MEDIA-US-306-backend-rxdb-sync.md)）
- [ ] `rx-model` 驱动后台配置编辑（[MEDIA-US-307](../stories/local-first/MEDIA-US-307-admin-rxdb-model.md)）
- [ ] 配置分支提交与后台应用同步（[MEDIA-US-308](../stories/local-first/MEDIA-US-308-config-branch-commit-sync.md)）

## 故事

> 只列范围；状态以 story YAML 为准，汇总见 [状态概览](../status-overview.md)。

- [MEDIA-US-301 浏览器本地草稿与图片持久化](../stories/local-first/MEDIA-US-301-browser-persistence.md) (High)
- [MEDIA-US-302 多端草稿同步与冲突处理](../stories/local-first/MEDIA-US-302-draft-sync.md) (Medium)

- [MEDIA-US-303 平台账号与同步管理](../stories/local-first/MEDIA-US-303-sync-targets.md) (High)
- [MEDIA-US-305 图片原文件同步到平台 Supabase](../stories/local-first/MEDIA-US-305-supabase-image-sync.md) (High)
- [MEDIA-US-306 后台服务 AiaoRX 双向同步](../stories/local-first/MEDIA-US-306-backend-rxdb-sync.md) (High)
- [MEDIA-US-307 `rx-model` 驱动后台配置编辑](../stories/local-first/MEDIA-US-307-admin-rxdb-model.md) (High)
- [MEDIA-US-308 配置分支提交与后台应用同步](../stories/local-first/MEDIA-US-308-config-branch-commit-sync.md) (High)

## 非目标

- 离线调用远程生成模型。
- Electron 桌面发行。

## 同步实施进展

本地工作区使用固定 UUID、AiaoRX + wa-sqlite/IndexedDB 与 OPFS，实体为 `SyncType.None`。可选账号会话已经验证，产品 DTO 复制已接线并通过双独立副本本地验证。本仓 Supabase adapter、同步插件与产品集成测试已通过；采用[绑定计划](../plans/account-workspace-binding.md)的账号隔离和确认流程，产品 RLS 已验；按 D-06 无限期保留冲突版本、tombstone 与变更日志，不启用 TTL/自动清理，显式重扫不丢弃本机改动。首阶段固定排除平台凭据与图片文件本体。301/302 的全部 AC 已通过当前范围验收，按 D-11 记为 Done，PR 评审与合并继续单独跟踪。首发图片与本地可靠性验收先于复制扩展，见[路线图](../roadmap.md)。用户自配供应商按 D-19 移除，草稿与作品元数据同步范围不变。

按 [D-16](../decisions.md#d-16统一使用平台-supabase)，当前体验收敛为：注册/登录平台账号 → 确认同步工作区与范围 → 元数据复制 → 单独确认原图范围 → 上传与跨设备取回。MEDIA-US-303/305 继续验收平台账号与私有原图，真实 Storage、生产 Web/Tauri 尚未关闭；自有项目授权接入已撤销并移除。
