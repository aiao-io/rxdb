# activationStateIdOf()

```ts
function activationStateIdOf(tableSet): string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/activation-state.ts:65](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/activation-state.ts#L65)

一套表的激活态行的主键：主检出位是 WORKING\_TREE\_ACTIVATION\_STATE\_ID，可写检出位是它的持有键（US-314 B2.2）。

## Parameters

| Parameter  | Type                                                        | Description      |
| ---------- | ----------------------------------------------------------- | ---------------- |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md) | 本实例挂的那套表 |

## Returns

`string`

这套表的激活态行的主键

## Remarks

每套表各有一份 `activationRevision`：检出位里切分支只推进自己那一行，主检出位与别的检出位手上的提交凭据不受影响。
只有一份的话，任何一处切分支都让所有人的凭据失效；不推进又放过了 `A → B → A` 之后的旧凭据。
分支代际（`branchGenerationSeq`）是全库一份的单调源，只在主检出位那一行上发放。
可写检出位的那一行随打开建、随关闭删（`checkout/worktree-manager.ts`）。
