---
id: ADESK-US-216
title: 桌面小组件管理
status: Done
priority: High
epic: ADESK-EPIC-002
created: 2026-12-04
updated: 2026-12-05
tags: [desktop, widgets, preferences]
dependsOn: [ADESK-US-105, ADESK-US-132]
capabilities: []
---

# 用户故事：桌面小组件管理

## 作为/我想要/以便

作为使用桌面小组件的用户，我想右键小组件把它移除、从桌面右键菜单进入「编辑小组件…」配置界面（抖动、移除按钮、小组件库、拖拽换序），以便像 macOS 一样自行决定桌面上放哪些小组件、按什么顺序放。

## 范围边界

### In Scope

- 右键任一桌面小组件弹出该小组件的菜单：含「移除小组件」与「编辑小组件…」；移除后该小组件从桌面消失、其余顺序不变。
- 桌面空白右键菜单的「编辑小组件…」（原 toast 占位）改为进入编辑模式：小组件抖动、左上角移除按钮、底部小组件库；编辑中点桌面空白、按 Esc 或点「完成」退出。
- 小组件图库使用 macOS Sequoia 风格的底部玻璃面板。左侧可搜索和选应用，右侧显示建议和按应用分组的预览。编辑期间 Dock 收起。点预览或拖到桌面空白处，都会把小组件加到左侧竖列末尾。已添加的预览显示「已添加」并禁用。
- 编辑模式拖拽小组件越过相邻小组件中点换位，松手落定并持久化；键盘等效：编辑模式 Tab 到小组件后按 ↑/↓ 换位。移除按钮与库按钮均可用键盘操作。
- 可见性与顺序写入本地偏好（`SystemPreference` 键 `desktop:widgets`，注册表 id 数组）：刷新与跨标签页保留/同步；损坏或未知 id 只过滤不整体拒绝，空数组合法（全部移除）。
- 搜索支持中英文，图库打开后焦点落到搜索框，关闭后交还焦点。Tab 在图库和桌面小组件之间循环。

### Out of Scope

- 单个小组件的内容配置（如天气城市）：小组件无设置项，macOS 的「编辑『天气』」菜单项不提供。
- 通知中心的小组件（时钟/电池/提醒事项等方形小组件）加入桌面库：桌面库只含注册表里的桌面小组件。
- 自由摆放（网格/任意位置）：小组件保持左侧竖排，只换顺序。
- 小组件尺寸调整与新增小组件类型。

## 验收标准

| #   | 前置条件                         | 操作                                                  | 预期结果                                                                                   | 状态 |
| --- | -------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---- |
| 1   | 桌面已就绪，默认小组件在左侧竖排 | 右键任一小组件                                        | 弹出该小组件的右键菜单，含「移除小组件」；桌面空白与其他位置的右键行为不受影响             | ✅   |
| 2   | 桌面小组件多于一个               | 右键小组件后点「移除小组件」                          | 该小组件从桌面消失，其余小组件顺序不变；刷新页面后仍不显示                                 | ✅   |
| 3   | 桌面空白                         | 右键 →「编辑小组件…」                                 | 进入编辑模式：每个小组件抖动并出现移除按钮，底部出现小组件库；桌面右键菜单该项变为「完成」 | ✅   |
| 4   | 编辑模式                         | 点某小组件的移除按钮                                  | 该小组件消失；图库中的该小组件预览变为可添加                                               | ✅   |
| 5   | 编辑模式且某小组件已移除         | 点击预览或把预览拖到桌面空白处                        | 该小组件加回末尾，预览卡片禁用并显示「已添加」                                             | ✅   |
| 6   | 编辑模式                         | 拖拽小组件越过相邻小组件中点；或 Tab 到小组件后按 ↑/↓ | 顺序换位；松手/按键落定并持久化（刷新后保持）                                              | ✅   |
| 7   | 编辑模式                         | 点库中「完成」、按 Esc，或点桌面空白                  | 退出编辑模式，抖动、移除按钮与小组件库消失                                                 | ✅   |
| 8   | 小组件配置已修改                 | 刷新页面；在另一标签页修改小组件配置                  | 可见性与顺序保留；另一标签页的修改实时同步；中英文界面文案齐全、新交互 aria 标注完整       | ✅   |
| 9   | 小组件图库已打开                 | 搜索、清除搜索或选应用分类                            | 预览区显示匹配项，空结果有提示，支持键盘操作                                               | ✅   |

## 验收证据

桌面行为由正式构建上的浏览器冒烟验证。运行 `pnpm nx run aiao-desktop-e2e:e2e --group=widget-management`。原始验收见[验收台账](../../verification-report.md)。

- `widgetManagement.desktopGlass` 检查三张桌面卡片在浅色和深色主题下的半透明底色与背景模糊样式。
- AC1/AC2：`widgetManagement.removeViaContextMenu`——右键小组件出现菜单，点「移除小组件」后该小组件消失、其余顺序不变。
- AC3：`widgetManagement.editModeOpens` 和 `widgetManagement.galleryLayout` 验证编辑按钮及图库的底部位置、玻璃材质和双栏。`widgetManagement.galleryLayout` 也验证右栏滚轮可用，经典滚动条的占宽计入右侧留白。
- AC4/AC5：`widgetManagement.galleryAddsBack` 和 `widgetManagement.galleryDragsToDesktop` 验证从图库点按和拖放都能加回。
- AC6：`widgetManagement.dragReorders`——拖拽换序并持久化；服务级换位与落点计算由 `desktop-widgets.spec.ts` 覆盖（键盘 ↑/↓ 换位走同一服务方法）。
- AC7：`widgetManagement.doneExitsEditMode`——「完成」/Esc/点桌面空白三种退出路径。
- AC8：`widgetManagement.reloadKeepsOrder`——刷新后可见性与顺序保持；跨标签页同步由 `desktop-widgets.spec.ts` 的 `external$` 用例覆盖；i18n 门禁（`desktop-i18n-coverage.spec.ts`）把关中英文案。

- AC9 由 `widgetManagement.galleryFindsWidgets`、`widget-gallery.spec.ts` 和 `a11y.widgets` 验证搜索、分类、无障碍树和键盘路径。

## 技术笔记

- 新服务 `DesktopWidgets`（`services/desktop-widgets.ts`）：`editing` signal + `ids` signal（默认注册表顺序），`add/remove/move/save/startEditing/stopEditing`；`move` 只改 signal 不落库（拖拽实时调用），松手才 `save()` 一次。持久化照抄 `DesktopItems` 模式：`Preferences` 键 `desktop:widgets`，构造器 `ready.then(restore)` + `external$` 订阅本键跨标签页同步；restore 时未知 id 过滤 + 去重，空数组合法。
- 渲染改造：`#dwidgets` 从硬编码三件套改为 `@for (def of widgets.list(); track def.id)` + `@switch`，外包 `.wgt-slot`（`data-widget` 供冒烟断言顺序）。
- 编辑模式与小组件库都内联渲染在 `#desktop` 里，不走 `PopoverService`（其遮罩的点外关闭会杀掉编辑模式）；Esc 退出接 `desktop-page.ts` 的 `dismissOverlay()` 链。
- 拖拽照图标 `grab()` 的局部监听 + pointer capture 模式：veil 上 `pointermove` 用中点规则算落点实时 `move()`，`translateY` 补偿 live 重排的布局位移；`pointercancel` 回退不落库。veil 同时挡掉编辑模式下的内容交互与双击打开。
- 键盘等效：编辑模式下小组件槽可 Tab，↑/↓ 换位（走 `move` + `save`）；移除按钮与库按钮均为真实按钮。

## 实现文件

- `aiao-desktop/apps/web/src/app/services/desktop-widgets.ts`（新服务，含落点计算纯函数）
- `aiao-desktop/apps/web/src/app/components/widgets/widget-gallery.ts` 和 `widget-preview.ts`（图库面板和静态预览）
- `aiao-desktop/apps/web/src/app/components/desktop-surface.ts` / `desktop-surface.html`（槽位渲染、右键菜单、拖拽与编辑模式）
- `aiao-desktop/apps/web/src/app/pages/desktop-page.ts`（服务注册与 Esc 链）
- `aiao-desktop/apps/web/src/styles.scss`（抖动与移除按钮样式）
- `aiao-desktop/apps/web/src/app/i18n/messages-en.ts` / `messages-zh.ts`
- `aiao-desktop/apps/e2e/src/groups/widget-management.mjs`

## References

- [PR 链接]（实现后填写）
