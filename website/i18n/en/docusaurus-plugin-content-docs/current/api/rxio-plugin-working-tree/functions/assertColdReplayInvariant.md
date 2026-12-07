# assertColdReplayInvariant()

```ts
function assertColdReplayInvariant(input): void;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:365](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L365)

核验冷重放不变量

## Parameters

| Parameter | Type                                                                                               | Description                         |
| --------- | -------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `input`   | [`ColdReplayInvariantInput`](/api/rxio-plugin-working-tree/interfaces/ColdReplayInvariantInput.md) | HEAD 投影、全部单元、业务表实际内容 |

## Returns

`void`

## Throws

[ColdReplayMismatchError](/api/rxio-plugin-working-tree/classes/ColdReplayMismatchError.md) 重放结果与业务表对不上

## Throws

[WorkingTreeReplayCorruptionError](/api/rxio-plugin-working-tree/classes/WorkingTreeReplayCorruptionError.md) 单元违反折叠不变量

## Remarks

捕获套件每组用例的末尾调用它。相等时静默返回——不打印「通过」，因为 6 个后端 × 十几组的日志里，
成功行只会淹没失败行。

## Example

```ts
assertColdReplayInvariant({ head, entries, actual: await readBusinessTables() });
```
