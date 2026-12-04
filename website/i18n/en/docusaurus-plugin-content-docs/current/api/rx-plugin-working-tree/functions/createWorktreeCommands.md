# createWorktreeCommands()

```ts
function createWorktreeCommands(database, patch): WorktreeCommands;
```

Defined in: [rx-plugin-working-tree/src/checkout/worktree-commands.ts:151](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-working-tree/src/checkout/worktree-commands.ts#L151)

造一份检出位命令。

## Parameters

| Parameter  | Type                                                                                   | Description |
| ---------- | -------------------------------------------------------------------------------------- | ----------- |
| `database` | [`RxDB`](/api/rx/classes/RxDB.md)                                                      | 主实例      |
| `patch`    | [`WorktreeStatePatch`](/api/rx-plugin-working-tree/type-aliases/WorktreeStatePatch.md) | 状态落点    |

## Returns

[`WorktreeCommands`](/api/rx-plugin-working-tree/interfaces/WorktreeCommands.md)

命令

## Throws

RxDBError 没装工作树插件
