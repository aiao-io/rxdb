# recordVisit()

```ts
function recordVisit(history, key): string[];
```

Defined in: [packages/rx-admin/src/tabs/tabs-ops.ts:60](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/tabs/tabs-ops.ts#L60)

记录一次访问，最近访问的在前，去重并限长。

## Parameters

| Parameter | Type                | Description      |
| --------- | ------------------- | ---------------- |
| `history` | readonly `string`[] | 当前历史。       |
| `key`     | `string`            | 被访问的页签键。 |

## Returns

`string`[]

新历史。
