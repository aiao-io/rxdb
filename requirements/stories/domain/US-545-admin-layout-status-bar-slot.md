---
id: US-545
title: AdminLayout 底部状态栏插槽：所有布局下常驻的位置与状态信息
status: Backlog
priority: Medium
epic: epic-010-model-driven-admin-framework
created: 2026-12-01
updated: 2026-12-01
tags: [domain, admin-framework, admin-shell, layout, tri-framework, admin]
---

# 用户故事：AdminLayout 底部状态栏插槽

## 作为/我想要/以便

**作为** 要像 VS Code 那样在窗口底部常驻显示「当前分支、未推送项数、在线状态」的应用开发者
**我想要** 三端 `AdminLayout` 提供一条底部状态栏，左右各一个扩展位，在所有布局模式、内容最大化与窄屏下都显示
**以便** 位置与状态信息常驻可见，不再挤在顶栏里

## 立项

[ADMIN-US-226](../../../rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md) 平台缺口 23（不验证；三端对称，非阻塞）。来源是 Admin 的 [D-26](../../../rxdb-admin-template/requirements/decisions.md#d-26外壳减负顶栏只留全局入口分支进底部状态栏推送与拉取合成一个按钮修改独立成页) 第 4 项（2026-12-01）。

## Admin 踩到的症状

Admin 进入工作台后顶栏右侧有约 14 个控件。D-26 把分支芯片、「未推送 n 项，只存在于此设备」、在线状态与上次检查时间移到底部常驻，顶栏只留全局入口。平台现有的页脚（[footer.tsx](../../../packages/rxdb-admin-react/src/layout/footer.tsx)）只放版权与备案号，默认关闭（`footer.enable: false`），在 full-content 布局与内容最大化时隐藏（[layout-state.ts](../../../packages/rxdb-admin/src/layout/layout-state.ts) 的 `showFooter`），不能承载必须常驻的位置信息。

## 平台交付前 Admin 的做法

分支芯片与状态标识留在顶栏（[ADMIN-US-227](../../../rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-249](../../../rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)），不做替代实现；平台交付后改挂状态栏，部件本身不变。

## 范围边界

### In Scope

- 三端 `AdminLayout` 新增底部状态栏与左右两个扩展位，入参名三端一致；没有传入任何内容时不渲染状态栏，不占高度。
- 状态栏在 [US-531](US-531-admin-shell-layout-tabbar.md) 的四种布局、内容最大化与窄屏下都显示；与页脚同时开启时，状态栏在页脚之下、贴住窗口底边。
- 内容区高度扣除状态栏，滚动内容不被遮住；窄屏时左右两侧放不下的部分按文档写明的规则收起。
- 状态栏是一个有可访问名称的 landmark，键盘顺序与读屏顺序跟随视觉顺序。

### Out of Scope

- 页脚（版权与备案号）的位置、开关与偏好项不变。
- 状态栏的偏好项（隐藏、调整高度）不做：放进来的是常驻位置信息，用户不能关掉。

## 验收标准

| #   | 前置条件                                          | 操作                           | 预期结果                                                                                               | 状态 |
| --- | ------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 三端 `AdminLayout`，左右扩展位各传入一段内容      | 渲染外壳                       | 状态栏贴住窗口底边，左侧内容靠左、右侧内容靠右；不传任何内容时不渲染状态栏                             | ⬜   |
| 2   | 四种布局模式、内容最大化、窄屏（不大于 768 像素） | 逐一切换                       | 状态栏每一种都显示；内容区高度扣除状态栏，滚到底时最后一行不被遮住；窄屏按文档规则收起，不出现横向滚动 | ⬜   |
| 3   | 页脚开启（版权与备案号）                          | 渲染外壳                       | 页脚在内容之后，状态栏在页脚之下贴住底边；两者不重叠                                                   | ⬜   |
| 4   | 键盘与读屏                                        | Tab 遍历整个外壳，读屏浏览地标 | 焦点顺序与视觉顺序一致；状态栏是带可访问名称的地标；axe 零违规                                         | ⬜   |
| 5   | Angular / React / Vue                             | 跑同名同断言的用例             | 三端结论一致，入参名一致                                                                               | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：待实现。

## 实现文件

- `packages/rxdb-admin/src/layout/layout-state.ts` —— 状态栏的显示判定（不随页脚与最大化隐藏）
- `packages/rxdb-admin-react/src/layout/admin-layout.tsx` 与新的状态栏组件
- `packages/rxdb-admin-angular/src/layout/` 的布局组件
- `packages/rxdb-admin-vue/src/layout/` 的布局组件
- 三端样式（`admin.css`）里的内容区高度

## References

- [ADMIN-US-226](../../../rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md)：缺口 23
- [US-531 后台外壳布局](US-531-admin-shell-layout-tabbar.md)、[US-543 顶栏在弹性占位之前的扩展位](US-543-admin-layout-header-leading-slot.md)
