# WorktreeStatePatch

```ts
type WorktreeStatePatch = <K>(key, state) => void;
```

Defined in: [packages/rx-plugin-working-tree/src/checkout/worktree-commands.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/checkout/worktree-commands.ts#L71)

往某一格状态里写一个新相位。

## Type Parameters

| Type Parameter                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-__typek"></a> `K` _extends_ keyof [`WorktreeAsyncStates`](/api/rx-plugin-working-tree/interfaces/WorktreeAsyncStates.md) |

## Parameters

| Parameter | Type                                                                                          | Description |
| --------- | --------------------------------------------------------------------------------------------- | ----------- |
| `key`     | `K`                                                                                           | 哪一格      |
| `state`   | [`WorktreeAsyncStates`](/api/rx-plugin-working-tree/interfaces/WorktreeAsyncStates.md)\[`K`\] | 新相位      |

## Returns

`void`
