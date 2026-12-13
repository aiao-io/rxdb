# WorkingTreeStatePatch

```ts
type WorkingTreeStatePatch = <K>(key, state) => void;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/working-tree-commands.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/working-tree-commands.ts#L67)

往某一格状态里写一个新相位。

## Type Parameters

| Type Parameter                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-__typek"></a> `K` _extends_ keyof [`WorkingTreeAsyncStates`](/api/rx-plugin-working-tree/interfaces/WorkingTreeAsyncStates.md) |

## Parameters

| Parameter | Type                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------- |
| `key`     | `K`                                                                                                 |
| `state`   | [`WorkingTreeAsyncStates`](/api/rx-plugin-working-tree/interfaces/WorkingTreeAsyncStates.md)\[`K`\] |

## Returns

`void`

## Remarks

按 key 分格而不是整份替换：`commit()` 进行中不该让 `statusState` 也变成 `loading`，
而整份替换要么做到这一点，要么逼每个框架自己拼一次「保留其余六格」的展开。
