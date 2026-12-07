# normalizeBoardTitle()

```ts
function normalizeBoardTitle(raw): string | null;
```

Defined in: [rxio-plugin-board/src/title.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/title.ts#L9)

去除首尾空白后的合法标题；空串或全空白返回 `null`。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `raw`     | `unknown` |

## Returns

`string` \| `null`
