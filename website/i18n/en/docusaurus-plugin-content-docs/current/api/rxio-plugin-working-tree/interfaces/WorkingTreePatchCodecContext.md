# WorkingTreePatchCodecContext

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-patch-codec.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/working-tree-patch-codec.ts#L61)

编解码所需的两个元数据解析器。

## Remarks

两者查的**不是**同一个东西，别合并：

- [WorkingTreePatchCodecContext.resolveTargetMetadata](/api/rxio-plugin-working-tree/interfaces/CommitPatchCodecContext.md#resolvetargetmetadata) 查的是 patch 所属的那个实体
  （由行上的 `namespace` / `entity` 给出），通常直接给 `schemaManager.getEntityMetadata`；
- [WorkingTreePatchCodecContext.resolveEntityMetadata](/api/rxio-plugin-working-tree/interfaces/CommitPatchCodecContext.md#resolveentitymetadata) 查的是**外键对端**实体，
  只在目标实体的 `propertyMap` 里找不到某个外键列时才被调用，给适配器的
  `encryptionContext.resolveEntityMetadata` 即可。

## Extended by

- [`CommitPatchCodecContext`](/api/rxio-plugin-working-tree/interfaces/CommitPatchCodecContext.md)

## Properties

### resolveEntityMetadata? \{#resolveentitymetadata\}

```ts
readonly resolveEntityMetadata?: RxDBChangeEntityMetadataResolver;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-patch-codec.ts:65](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/working-tree-patch-codec.ts#L65)

外键列反查对端实体元数据；缺省时外键列按本实体已声明的类型处理

---

### resolveTargetMetadata \{#resolvetargetmetadata\}

```ts
readonly resolveTargetMetadata: (entity, namespace) =>
  | Readonly<EntityMetadataType>
  | undefined;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/working-tree-patch-codec.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/working-tree-patch-codec.ts#L63)

按 `(entity, namespace)` 解析 patch 所属实体的元数据

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `entity`    | `string` |
| `namespace` | `string` |

#### Returns

\| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;
\| `undefined`
