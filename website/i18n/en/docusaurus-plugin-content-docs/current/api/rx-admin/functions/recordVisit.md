# recordVisit()

```ts
function recordVisit(history, key): string[];
```

Defined in: [tabs/tabs-ops.ts:60](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L60)

记录一次访问，最近访问的在前，去重并限长。

## Parameters

| Parameter | Type                | Description      |
| --------- | ------------------- | ---------------- |
| `history` | readonly `string`[] | 当前历史。       |
| `key`     | `string`            | 被访问的页签键。 |

## Returns

`string`[]

新历史。
