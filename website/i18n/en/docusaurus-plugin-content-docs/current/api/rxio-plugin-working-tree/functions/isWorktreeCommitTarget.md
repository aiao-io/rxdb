# isWorktreeCommitTarget()

```ts
function isWorktreeCommitTarget(target): target is WorktreeCommitTarget;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-target.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-target.ts#L26)

是不是提交视图。

## Parameters

| Parameter | Type                                                                             | Description   |
| --------- | -------------------------------------------------------------------------------- | ------------- |
| `target`  | [`WorktreeTarget`](/api/rxio-plugin-working-tree/type-aliases/WorktreeTarget.md) | 检出位的 HEAD |

## Returns

`target is WorktreeCommitTarget`

提交视图时为 `true`
