# WorkingTreeStatePatch

```ts
type WorkingTreeStatePatch = <K>(key, state) => void;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/working-tree-commands.ts#L60)

往某一格状态里写一个新相位。

## Type Parameters

| Type Parameter                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-__typek"></a> `K` _extends_ keyof [`WorkingTreeAsyncStates`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeAsyncStates.md) |

## Parameters

| Parameter | Type                                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------- |
| `key`     | `K`                                                                                                   |
| `state`   | [`WorkingTreeAsyncStates`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeAsyncStates.md)\[`K`\] |

## Returns

`void`

## Remarks

按 key 分格而不是整份替换：`commit()` 进行中不该让 `statusState` 也变成 `loading`，
而整份替换要么做到这一点，要么逼每个框架自己拼一次「保留其余六格」的展开。
