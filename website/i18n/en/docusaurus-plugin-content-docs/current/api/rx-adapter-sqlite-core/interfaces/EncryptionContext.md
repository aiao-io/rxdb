# EncryptionContext

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:20](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L20)

加密上下文：密钥环、命名空间与实体元数据解析器。

## Properties

### envelopePassthrough? \{#envelopepassthrough\}

```ts
envelopePassthrough?: boolean;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:28](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L28)

加密列的值已是信封：原样写下、不加密，遇到不是信封的值直接抛（只读检出位建快照，US-313）。
打开时不碰密钥环。

---

### keyring \{#keyring\}

```ts
keyring: Keyring | null;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:21](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L21)

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:22](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L22)

---

### resolveEntityMetadata? \{#resolveentitymetadata\}

```ts
resolveEntityMetadata?: (entity, namespace) =>
  | Readonly<EntityMetadataType>
  | undefined;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:23](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L23)

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `entity`    | `string` |
| `namespace` | `string` |

#### Returns

\| `Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt;
\| `undefined`
