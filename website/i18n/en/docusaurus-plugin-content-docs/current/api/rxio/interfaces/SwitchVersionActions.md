---
sidebar_label: 'SwitchVersionActions⟨T⟩'
---

# SwitchVersionActions`<T>`

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:354](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L354)

切换分支版本需要的操作

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Properties

### deletes \{#deletes\}

```ts
deletes: Map<string, SwitchVersionChange<T>>;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:359](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L359)

需要删除的实体键集合 key
key 格式：`${namespace}:${entityName}:${entityId}`

---

### inserts \{#inserts\}

```ts
inserts: Map<string, SwitchVersionChange<T>>;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:371](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L371)

需要插入的实体键集合 key
key 格式：`${namespace}:${entityName}:${entityId}`

---

### updateRxDBChangeSequence? \{#updaterxdbchangesequence\}

```ts
updateRxDBChangeSequence?: number;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:377](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L377)

更新 RxDBChange 序列号
local only, 不会同步到远程

---

### updates \{#updates\}

```ts
updates: Map<string, SwitchVersionChange<T>>;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:365](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L365)

需要更新的实体键集合 key
key 格式：`${namespace}:${entityName}:${entityId}`
