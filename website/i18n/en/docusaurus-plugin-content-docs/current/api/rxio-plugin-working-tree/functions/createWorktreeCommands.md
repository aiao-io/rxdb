# createWorktreeCommands()

```ts
function createWorktreeCommands(database, patch): WorktreeCommands;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-commands.ts:151](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-commands.ts#L151)

造一份检出位命令。

## Parameters

| Parameter  | Type                                                                                     | Description |
| ---------- | ---------------------------------------------------------------------------------------- | ----------- |
| `database` | [`RxDB`](/api/rxio/classes/RxDB.md)                                                      | 主实例      |
| `patch`    | [`WorktreeStatePatch`](/api/rxio-plugin-working-tree/type-aliases/WorktreeStatePatch.md) | 状态落点    |

## Returns

[`WorktreeCommands`](/api/rxio-plugin-working-tree/interfaces/WorktreeCommands.md)

命令

## Throws

RxDBError 没装工作树插件
