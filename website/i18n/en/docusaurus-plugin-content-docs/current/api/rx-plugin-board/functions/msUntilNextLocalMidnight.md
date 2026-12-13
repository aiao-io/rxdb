# msUntilNextLocalMidnight()

```ts
function msUntilNextLocalMidnight(now): number;
```

Defined in: [packages/rx-plugin-board/src/due-status.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/due-status.ts#L36)

距下一个本地午夜的毫秒数，至少 1 秒（跨午夜重新计算派生状态用）。

## Parameters

| Parameter | Type   |
| --------- | ------ |
| `now`     | `Date` |

## Returns

`number`
