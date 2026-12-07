---
sidebar_label: 'IRepositoryConfig⟨RT⟩'
---

# IRepositoryConfig`<RT>`

Defined in: [rxio/src/rxio.types.ts:52](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio.types.ts#L52)

IRepositoryConfig 统一注册配置

## Remarks

增量 merge 实现**不在这里**：它按 task 类型注册在
[QueryManager.registerMergeCreateFn](/api/rxio/interfaces/QueryManager.md#registermergecreatefn) 一族上，由各 Repository 自己在构造期登记
（见 `TreeRepository` / `GraphRepository`）。这里只声明「用哪个类、要不要动态造实体、
哪些同步策略撑不住」。

## Type Parameters

| Type Parameter                                                                                                   | Default type                                                       |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| <a id="type-parameter-rt"></a> `RT` _extends_ [`RepositoryInstance`](/api/rxio/interfaces/RepositoryInstance.md) | [`RepositoryInstance`](/api/rxio/interfaces/RepositoryInstance.md) |

## Properties

### class \{#class\}

```ts
class: RepositoryConstructor<RT>;
```

Defined in: [rxio/src/rxio.types.ts:58](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio.types.ts#L58)

---

### entityGenerator? \{#entitygenerator\}

```ts
entityGenerator?: (metadata) =>
  | EntityType
  | EntityType[];
```

Defined in: [rxio/src/rxio.types.ts:56](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio.types.ts#L56)

根据 [EntityMetadata](/api/rxio/type-aliases/EntityMetadata.md) 动态生成 Entity 类（中间表等场景）

#### Parameters

| Parameter  | Type                                                         |
| ---------- | ------------------------------------------------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |

#### Returns

\| [`EntityType`](/api/rxio/type-aliases/EntityType.md)
\| [`EntityType`](/api/rxio/type-aliases/EntityType.md)[]

---

### unsupportedPermissionRules? \{#unsupportedpermissionrules\}

```ts
unsupportedPermissionRules?: string;
```

Defined in: [rxio/src/rxio.types.ts:98](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio.types.ts#L98)

本仓储撑不住规则形式的写权限（US-029）时，**不支持的理由**。

#### Remarks

注册期校验会把实体上的每条规则翻成 `invalidPermissions` 违规，理由原样拼进消息。
规则判定落在门面的公开写入口上；仓储另有绕开门面的写入口时（如图插件的 `addEdge()` 直写边表），
声明了规则也拦不住，所以由注册方声明而不是核心硬编码。

#### Example

```typescript
rxdb.repository('GraphRepository', {
  class: GraphRepository, // 来自 @aiao/rxio-plugin-graph
  unsupportedPermissionRules: 'addEdge() 直写边表、不经门面写入口，规则判定管不到这些写。'
});
```

---

### unsupportedSyncTypes? \{#unsupportedsynctypes\}

```ts
unsupportedSyncTypes?: Partial<Record<SyncType, string>>;
```

Defined in: [rxio/src/rxio.types.ts:80](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio.types.ts#L80)

本仓储撑不住的同步策略，键是策略、值是**不支持的理由**。

#### Remarks

注册期校验会把这里的声明翻成 `unsupportedRepositorySyncType` 违规，理由原样拼进消息 ——
所以理由要写清「为什么坏」和「改用什么」，它是开发者唯一能看到的说明。

「哪种仓储在哪种策略下会坏」是仓储实现的知识，核心没有判据，因此由注册方声明而不是
核心硬编码；插件注册的仓储与核心内置仓储在这条规则上走同一条路。

#### Example

```typescript
rxdb.repository('TreeRepository', {
  class: TreeRepository, // 来自 @aiao/rxio-plugin-tree
  unsupportedSyncTypes: {
    [SyncType.QueryCache]: '树查询依赖本地完整的祖先链，而缓存只覆盖查过的 where 命中的行。'
  }
});
```
