# WorktreeStatePatch

```ts
type WorktreeStatePatch = <K>(key, state) => void;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-commands.ts:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/checkout/worktree-commands.ts#L71)

往某一格状态里写一个新相位。

## Type Parameters

| Type Parameter                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-__typek"></a> `K` _extends_ keyof [`WorktreeAsyncStates`](/api/rxio-plugin-working-tree/interfaces/WorktreeAsyncStates.md) |

## Parameters

| Parameter | Type                                                                                            | Description |
| --------- | ----------------------------------------------------------------------------------------------- | ----------- |
| `key`     | `K`                                                                                             | 哪一格      |
| `state`   | [`WorktreeAsyncStates`](/api/rxio-plugin-working-tree/interfaces/WorktreeAsyncStates.md)\[`K`\] | 新相位      |

## Returns

`void`
