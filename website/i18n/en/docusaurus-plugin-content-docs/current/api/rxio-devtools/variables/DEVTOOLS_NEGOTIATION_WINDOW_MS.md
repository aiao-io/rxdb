# DEVTOOLS_NEGOTIATION_WINDOW_MS

```ts
const DEVTOOLS_NEGOTIATION_WINDOW_MS: 1000;
```

Defined in: [v2/constants.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/constants.ts#L23)

版本决策窗口，单位毫秒。

## Remarks

从**首次暂存 legacy HANDSHAKE** 起算，不是从 panel 初始化起算。以 init 起算会让
content script 注入等待（`chrome.permissions.request` 的用户授权，延迟无上界）
把窗口耗尽，从而让「双方都支持 v2」的组合稳定退回 v1。
