# focusModalTab()

```ts
function focusModalTab(root, backwards): boolean;
```

Defined in: [rxio-plugin-board/src/focus-trap.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/focus-trap.ts#L44)

将模态框的 Tab 限制在框内；空框聚焦容器，中间位置沿用浏览器顺序。

## Parameters

| Parameter   | Type          | Description          |
| ----------- | ------------- | -------------------- |
| `root`      | `HTMLElement` | 当前看板的根元素     |
| `backwards` | `boolean`     | 是否按下 Shift + Tab |

## Returns

`boolean`

已接管焦点时为 true
