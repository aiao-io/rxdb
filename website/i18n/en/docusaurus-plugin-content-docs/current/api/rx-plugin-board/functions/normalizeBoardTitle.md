# normalizeBoardTitle()

```ts
function normalizeBoardTitle(raw): string | null;
```

Defined in: [packages/rx-plugin-board/src/title.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/title.ts#L9)

去除首尾空白后的合法标题；空串或全空白返回 `null`。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `raw`     | `unknown` |

## Returns

`string` \| `null`
