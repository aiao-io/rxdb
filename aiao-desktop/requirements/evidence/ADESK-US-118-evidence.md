# ADESK-US-118 邮件布局和分栏回归

2026-12-05 补充邮件页头和分栏回归。`localMail.headerLayoutAndSearch` 覆盖窄窗口的单排按钮、独立搜索行、动态计数、关闭搜索后的焦点和上下拖动列表。更窄的触屏窗口用搜索框临时替换工具栏操作，关闭后恢复操作和焦点，见 [`mobileToolbars.mailSearch`](../../apps/e2e/src/groups/mobile-toolbars.mjs)。`localMail.resizablePanes` 覆盖左右拖动、隐藏和恢复侧栏、缩窄窗口后恢复分栏大小。工具栏操作由 `localMail.headerMovesMessageToTrash` 和 `localMail.replyAndForwardContent` 覆盖。见 [Mail 冒烟](../../apps/e2e/src/groups/local-mail.mjs)。

[需求故事](../stories/desktop/ADESK-US-118-local-mail-drafts.md#验收证据)
