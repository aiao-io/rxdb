/**
 * 回放器的内联样式。
 *
 * @remarks
 * 颜色都走 `--rxio-replayer-*` 变量，宿主在任一祖先上覆盖即可换肤；默认值在浅色 / 深色下都满足 WCAG AA 对比度。
 * `.replayer-wrapper` / `.replayer-mouse` 是 rrweb `Replayer` 自己生成的节点，这里只给最少的定位样式，不依赖 rrweb 的样式表。
 */
export const REPLAYER_STYLE = `
.rxio-replayer {
  --rxio-replayer-fg: var(--rxio-replayer-fg-override, #1f2328);
  --rxio-replayer-bg: var(--rxio-replayer-bg-override, #ffffff);
  --rxio-replayer-muted: var(--rxio-replayer-muted-override, #59636e);
  --rxio-replayer-accent: var(--rxio-replayer-accent-override, #0550ae);
  --rxio-replayer-border: var(--rxio-replayer-border-override, #d1d9e0);
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--rxio-replayer-fg);
  background: var(--rxio-replayer-bg);
  font: 14px/1.4 system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
  .rxio-replayer {
    --rxio-replayer-fg: var(--rxio-replayer-fg-override, #f0f6fc);
    --rxio-replayer-bg: var(--rxio-replayer-bg-override, #0d1117);
    --rxio-replayer-muted: var(--rxio-replayer-muted-override, #9198a1);
    --rxio-replayer-accent: var(--rxio-replayer-accent-override, #4493f8);
    --rxio-replayer-border: var(--rxio-replayer-border-override, #3d444d);
  }
}
.rxio-replayer__stage {
  position: relative;
  overflow: auto;
  border: 1px solid var(--rxio-replayer-border);
}
.rxio-replayer__stage .replayer-wrapper {
  position: relative;
}
.rxio-replayer__stage .replayer-wrapper > iframe {
  border: 0;
  pointer-events: none;
}
.rxio-replayer__stage .replayer-mouse {
  position: absolute;
  width: 12px;
  height: 12px;
  margin: -6px 0 0 -6px;
  border-radius: 50%;
  background: var(--rxio-replayer-accent);
  pointer-events: none;
}
.rxio-replayer__controls {
  display: flex;
  align-items: center;
  gap: 8px;
}
.rxio-replayer__timeline {
  flex: 1;
  accent-color: var(--rxio-replayer-accent);
}
.rxio-replayer button {
  color: inherit;
  background: transparent;
  border: 1px solid var(--rxio-replayer-border);
  border-radius: 4px;
  padding: 2px 8px;
  font: inherit;
  cursor: pointer;
}
.rxio-replayer button:focus-visible,
.rxio-replayer__timeline:focus-visible {
  outline: 2px solid var(--rxio-replayer-accent);
  outline-offset: 2px;
}
.rxio-replayer__commits {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.rxio-replayer__status,
.rxio-replayer__empty {
  margin: 0;
  color: var(--rxio-replayer-muted);
}
.rxio-replayer__error {
  color: var(--rxio-replayer-fg);
}
`;
