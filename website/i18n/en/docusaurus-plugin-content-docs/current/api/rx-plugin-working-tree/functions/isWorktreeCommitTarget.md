# isWorktreeCommitTarget()

```ts
function isWorktreeCommitTarget(target): target is WorktreeCommitTarget;
```

Defined in: [packages/rx-plugin-working-tree/src/checkout/worktree-target.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/checkout/worktree-target.ts#L26)

是不是提交视图。

## Parameters

| Parameter | Type                                                                           | Description   |
| --------- | ------------------------------------------------------------------------------ | ------------- |
| `target`  | [`WorktreeTarget`](/api/rx-plugin-working-tree/type-aliases/WorktreeTarget.md) | 检出位的 HEAD |

## Returns

`target is WorktreeCommitTarget`

提交视图时为 `true`
