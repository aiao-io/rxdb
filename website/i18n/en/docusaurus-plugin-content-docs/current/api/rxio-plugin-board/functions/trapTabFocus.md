# trapTabFocus()

```ts
function trapTabFocus<T>(focusables, active, backwards): T | null;
```

Defined in: [rxio-plugin-board/src/focus-trap.ts:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/focus-trap.ts#L28)

Tab 焦点循环目标。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter    | Type           | Description                    |
| ------------ | -------------- | ------------------------------ |
| `focusables` | readonly `T`[] | 对话框内可聚焦元素（文档顺序） |
| `active`     | `T` \| `null`  | 当前焦点                       |
| `backwards`  | `boolean`      | 是否 `Shift + Tab`             |

## Returns

`T` \| `null`

需要接管时要聚焦的元素：首尾绕回，焦点不在序列里时拉回对话框；
焦点在中间（交给浏览器默认顺序）或对话框里没有可聚焦元素时为 `null`
