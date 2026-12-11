---
id: ADMIN-EPIC-011
status: Backlog
startDate: TBD
targetDate: TBD
owner: jimmy
---

# 混合写入与访客读取

## 愿景

模板里并存两种写入方式，按实体区分：订单这类不需要审核的数据直写，推送即对成员生效；商品这类需要把关的数据仅经变更请求进主干。主干上标为公开的商品不登录就能看，内部商品与成本价不出工作台。

## 为什么单列一个 Epic

[D-36](../decisions.md#d-36按实体定写入模式直写实体走日志同步公开商品对访客可读) 修订了单一数据通道（D-14）与全站先登录（D-10）两条已定的边界，同时改动安装集、服务端的授权面与对外的读路径。ADMIN-EPIC-006～010 都建立在「全产品数据只走提交交换」之上，这组故事挂不进其中任何一个。故事之间有硬顺序：安装集在前，商品与公开投影、订单各自依赖它，公开商品页依赖公开投影。

两条与本 Epic 无依赖的安全收口归 [ADMIN-EPIC-004](ADMIN-EPIC-004.md)：只读投影结构上只读（[ADMIN-US-279](../stories/collaboration/ADMIN-US-279-read-only-projection-views.md)，同时是安装集的前置）与读策略同口径（[ADMIN-US-280](../stories/collaboration/ADMIN-US-280-read-policy-matches-grants.md)）。

ADMIN-US-281、ADMIN-US-282 与 ADMIN-US-284 改动服务端的授权面与对外的读路径，按 [ADMIN-EPIC-009](ADMIN-EPIC-009.md) 的做法以独立安全评审通过为交付前提：发现登记在仓库根 `requirements/reviews/admin-collaboration/`，有未关闭的发现不合入。

规则见[共享契约](../collaboration-contract.md#c14写入模式直写实体与公开投影) C14，设计与顺序见[实施计划](../plans/mixed-write-tasks.md)，立项之前的设计验证见[验证记录](../plans/mixed-write-verification.md)。

## 目标

- [ ] 安装集加入平台的日志同步 SQL，授权与分区各只有一个来源，装完有核对（[ADMIN-US-281](../stories/collaboration/ADMIN-US-281-mixed-install-set.md)）
- [ ] 商品作为工作台实体仅经变更请求进主干，公开商品随合并写进只读的公开投影（[ADMIN-US-282](../stories/collaboration/ADMIN-US-282-catalog-via-pr-public-projection.md)）
- [ ] 三端各有一个登录门之外的公开商品页，经只读的访客库读公开投影（[ADMIN-US-283](../stories/collaboration/ADMIN-US-283-visitor-public-catalog-page.md)）
- [ ] 订单与订单项直写：按工作台分区、按成员权限读写、写入记在调用者名下，三端有订单页（[ADMIN-US-284](../stories/collaboration/ADMIN-US-284-direct-write-orders.md)）

## 故事

本清单只列范围，状态见 [status-overview](../status-overview.md)。

- [ADMIN-US-281 安装集加入平台的日志同步 SQL：安装顺序、分区函数与安装集核对](../stories/collaboration/ADMIN-US-281-mixed-install-set.md) (High)
- [ADMIN-US-282 商品仅经变更请求进主干，公开商品随合并发布到只读的公开投影](../stories/collaboration/ADMIN-US-282-catalog-via-pr-public-projection.md) (High)
- [ADMIN-US-283 公开商品页：不登录就能看主干上的公开商品](../stories/collaboration/ADMIN-US-283-visitor-public-catalog-page.md) (Medium)
- [ADMIN-US-284 订单直写：订单与订单项不经变更请求，推送即对成员生效](../stories/collaboration/ADMIN-US-284-direct-write-orders.md) (Medium)

实施顺序见[实施计划](../plans/mixed-write-tasks.md#实施切片)。

## 非目标

- 改平台的 demo（`apps/dev-rxdb-supabase`），或把它的 SQL 装进 Admin 的库
- 改公共包，例如给适配器加授权函数名选项
- 保留「只装产品迁移」的部署形态
- 把直写实体与仅经 PR 的实体放进同一个本机库
- 按实体的写权限：「只有管理员能改商品，编辑者能改别的实体」
- 通用的发布机制与异步发布
- demo 订单的其余四张表：客户、证件、分类与联结表
