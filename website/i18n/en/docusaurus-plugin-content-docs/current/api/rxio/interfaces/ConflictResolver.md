# ConflictResolver

Defined in: [rxio/src/sync-contract/conflict.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/conflict.ts#L72)

冲突解决器接口

可自定义实现。注意运行时能自动应用的解决结果只有 `KEEP_LOCAL` 与 `KEEP_REMOTE`，
返回 `MERGE` / `DEFER` 会让本轮拉取整体回滚，详见 [ConflictResolution](/api/rxio/type-aliases/ConflictResolution.md)。

通过 [PullOptions.conflictResolver](/api/rxio/interfaces/PullOptions.md#conflictresolver) 或 [PullRepositoryOptions.conflictResolver](/api/rxio/interfaces/PullRepositoryOptions.md#conflictresolver)
传入；不传则用 [LWWConflictResolver](/api/rxio/classes/LWWConflictResolver.md)。

## Example

**交互式选择（返回值仍须落在两种可应用结果上）**

```typescript
class MyResolver implements ConflictResolver {
  async resolve(conflict: Conflict): Promise<ConflictResolution> {
    const keepLocal = await showConflictDialog(conflict);
    return { type: keepLocal ? 'KEEP_LOCAL' : 'KEEP_REMOTE' };
  }
}
```

## Methods

### resolve() \{#resolve\}

```ts
resolve(conflict): Promise<ConflictResolution>;
```

Defined in: [rxio/src/sync-contract/conflict.ts:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/conflict.ts#L79)

解决单个冲突

#### Parameters

| Parameter  | Type                                           | Description |
| ---------- | ---------------------------------------------- | ----------- |
| `conflict` | [`Conflict`](/api/rxio/interfaces/Conflict.md) | 冲突信息    |

#### Returns

`Promise`&lt;[`ConflictResolution`](/api/rxio/type-aliases/ConflictResolution.md)&gt;

冲突解决结果

---

### resolveAll()? \{#resolveall\}

```ts
resolveAll ? conflicts : Promise<ConflictResolution[]>;
```

Defined in: [rxio/src/sync-contract/conflict.ts:89](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/conflict.ts#L89)

批量解决冲突（可选优化）

默认实现会逐个调用 resolve()

#### Parameters

| Parameter   | Type                                             | Description |
| ----------- | ------------------------------------------------ | ----------- |
| `conflicts` | [`Conflict`](/api/rxio/interfaces/Conflict.md)[] | 冲突列表    |

#### Returns

`Promise`&lt;[`ConflictResolution`](/api/rxio/type-aliases/ConflictResolution.md)[]&gt;

解决结果列表
