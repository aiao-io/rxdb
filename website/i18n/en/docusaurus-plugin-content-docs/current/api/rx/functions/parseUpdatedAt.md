# parseUpdatedAt()

```ts
function parseUpdatedAt(value, context): number;
```

Defined in: [packages/rx/src/repository/updated-at.utils.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/repository/updated-at.utils.ts#L22)

把 `updatedAt` 解析成毫秒时间点。

## Parameters

| Parameter | Type     | Description                                           |
| --------- | -------- | ----------------------------------------------------- |
| `value`   | `string` | 待解析的时间串                                        |
| `context` | `string` | 报错时用于定位的上下文，例如 `"实体 'p-1' 的 remote"` |

## Returns

`number`

毫秒时间点

## Throws

TypeError 解析不出时间点时抛出。

## Remarks

不返回 0、也不把解析失败当成「过期」：那会让一条坏数据把整个 QueryCache 变成
每轮全量重拉，而且完全无声。拉不动和永远重拉都是故障，但后者查不出来。
