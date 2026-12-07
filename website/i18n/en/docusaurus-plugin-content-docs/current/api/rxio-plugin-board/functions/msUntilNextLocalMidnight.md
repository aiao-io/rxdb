# msUntilNextLocalMidnight()

```ts
function msUntilNextLocalMidnight(now): number;
```

Defined in: [rxio-plugin-board/src/due-status.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/due-status.ts#L36)

距下一个本地午夜的毫秒数，至少 1 秒（跨午夜重新计算派生状态用）。

## Parameters

| Parameter | Type   |
| --------- | ------ |
| `now`     | `Date` |

## Returns

`number`
