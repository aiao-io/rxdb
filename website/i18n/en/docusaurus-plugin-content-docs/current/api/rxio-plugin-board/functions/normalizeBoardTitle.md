# normalizeBoardTitle()

```ts
function normalizeBoardTitle(raw): string | null;
```

Defined in: [rxio-plugin-board/src/title.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/title.ts#L9)

去除首尾空白后的合法标题；空串或全空白返回 `null`。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `raw`     | `unknown` |

## Returns

`string` \| `null`
