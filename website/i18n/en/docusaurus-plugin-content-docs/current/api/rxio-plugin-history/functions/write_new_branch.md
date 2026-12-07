# write_new_branch()

```ts
function write_new_branch(rxdb, executor, input): Promise<RxDBBranch>;
```

Defined in: [rxio-plugin-history/src/create-branch.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-history/src/create-branch.ts#L44)

**`Internal`**

在调用方的事务里写下一条新分支：分支行，再加每个系统贡献方的那几行。

## Parameters

| Parameter  | Type                                                                            | Description                                                                      |
| ---------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `rxdb`     | [`RxDB`](/api/rxio/classes/RxDB.md)                                             | 宿主；取它的实体管理器与系统贡献                                                 |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md)            | 调用方那个写事务的执行器                                                         |
| `input`    | [`NewBranchRowInput`](/api/rxio-plugin-history/interfaces/NewBranchRowInput.md) | 见 [NewBranchRowInput](/api/rxio-plugin-history/interfaces/NewBranchRowInput.md) |

## Returns

`Promise`&lt;[`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)&gt;

刚写下的分支行

## Remarks

从 create\_branch 的事务体里拆出来，给工作树插件的「从提交建分支」（US-314）复用：那条路径要在
自己的受管事务里过能力门禁，分叉点由那个提交记下的位置给出——`(父分支, null)` 这种「停在父分支自己的分叉点上」
的位置，`createBranch(id, fromChangeId)` 的入参表达不了。查重、解析父分支都留给调用方：两条路径各自的
校验次序不同，揉进这里就得在两边都兜着对方的次序。

分支行写在贡献行之前，贡献方串行调用、抛错即中断，理由见 create\_branch。
