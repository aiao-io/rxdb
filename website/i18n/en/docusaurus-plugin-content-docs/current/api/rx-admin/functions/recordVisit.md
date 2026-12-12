# recordVisit()

```ts
function recordVisit(history, key): string[];
```

Defined in: [rx-admin/src/tabs/tabs-ops.ts:60](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-ops.ts#L60)

记录一次访问，最近访问的在前，去重并限长。

## Parameters

| Parameter | Type                | Description      |
| --------- | ------------------- | ---------------- |
| `history` | readonly `string`[] | 当前历史。       |
| `key`     | `string`            | 被访问的页签键。 |

## Returns

`string`[]

新历史。
