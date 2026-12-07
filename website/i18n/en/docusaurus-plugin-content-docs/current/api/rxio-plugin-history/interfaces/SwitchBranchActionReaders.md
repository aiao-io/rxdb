# SwitchBranchActionReaders

Defined in: [rxio-plugin-history/src/switch-branch-actions.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-history/src/switch-branch-actions.ts#L28)

算切换分支所需操作要用到的最小仓库能力。

## Remarks

与 BranchChangeReader 同一个理由写成结构化接口：本地仓库与事务执行器给出的
`IRepository` 都接得住，两边的 `find` 入参本就是同一个类型。

## Properties

### branchRepository \{#branchrepository\}

```ts
readonly branchRepository: object;
```

Defined in: [rxio-plugin-history/src/switch-branch-actions.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-history/src/switch-branch-actions.ts#L30)

读分支行

#### find()

```ts
find(options): Promise<RxDBBranch[]>;
```

按条件查分支

##### Parameters

| Parameter | Type                                                                                                                                                                                         | Description |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `options` | [`FindOptions`](/api/rxio/interfaces/FindOptions.md)&lt;_typeof_ [`RxDBBranch`](/api/rxio/classes/RxDBBranch.md), [`RxDBBranchRuleGroup`](/api/rxio/type-aliases/RxDBBranchRuleGroup.md)&gt; | 查询选项    |

##### Returns

`Promise`&lt;[`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)[]&gt;

命中的分支行

---

### changeRepository \{#changerepository\}

```ts
readonly changeRepository: BranchChangeReader;
```

Defined in: [rxio-plugin-history/src/switch-branch-actions.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-history/src/switch-branch-actions.ts#L41)

读变更行；见 BranchChangeReader
