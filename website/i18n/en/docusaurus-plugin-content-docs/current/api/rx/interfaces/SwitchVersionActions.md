---
sidebar_label: 'SwitchVersionActions⟨T⟩'
---

# SwitchVersionActions`<T>`

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:354](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L354)

切换分支版本需要的操作

## Type Parameters

| Type Parameter                                                                                 | Default type                                       |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) | [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Properties

### deletes \{#deletes\}

```ts
deletes: Map<string, SwitchVersionChange<T>>;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:359](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L359)

需要删除的实体键集合 key
key 格式：`${namespace}:${entityName}:${entityId}`

---

### inserts \{#inserts\}

```ts
inserts: Map<string, SwitchVersionChange<T>>;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:371](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L371)

需要插入的实体键集合 key
key 格式：`${namespace}:${entityName}:${entityId}`

---

### updateAiaoRxChangeSequence? \{#updateaiaorxchangesequence\}

```ts
updateAiaoRxChangeSequence?: number;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:377](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L377)

更新 AiaoRxChange 序列号
local only, 不会同步到远程

---

### updates \{#updates\}

```ts
updates: Map<string, SwitchVersionChange<T>>;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:365](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L365)

需要更新的实体键集合 key
key 格式：`${namespace}:${entityName}:${entityId}`
