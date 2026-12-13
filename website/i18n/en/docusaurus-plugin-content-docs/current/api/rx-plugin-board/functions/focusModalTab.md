# focusModalTab()

```ts
function focusModalTab(root, backwards): boolean;
```

Defined in: [packages/rx-plugin-board/src/focus-trap.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/focus-trap.ts#L44)

将模态框的 Tab 限制在框内；空框聚焦容器，中间位置沿用浏览器顺序。

## Parameters

| Parameter   | Type          | Description          |
| ----------- | ------------- | -------------------- |
| `root`      | `HTMLElement` | 当前看板的根元素     |
| `backwards` | `boolean`     | 是否按下 Shift + Tab |

## Returns

`boolean`

已接管焦点时为 true
