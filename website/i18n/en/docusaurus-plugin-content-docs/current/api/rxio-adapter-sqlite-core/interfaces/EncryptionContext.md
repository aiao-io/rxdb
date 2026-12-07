# EncryptionContext

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L20)

加密上下文：密钥环、命名空间与实体元数据解析器。

## Properties

### envelopePassthrough? \{#envelopepassthrough\}

```ts
envelopePassthrough?: boolean;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L28)

加密列的值已是信封：原样写下、不加密，遇到不是信封的值直接抛（只读检出位建快照，US-313）。
打开时不碰密钥环。

---

### keyring \{#keyring\}

```ts
keyring: Keyring | null;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L21)

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:22](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L22)

---

### resolveEntityMetadata? \{#resolveentitymetadata\}

```ts
resolveEntityMetadata?: (entity, namespace) =>
  | Readonly<EntityMetadataType>
  | undefined;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L23)

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `entity`    | `string` |
| `namespace` | `string` |

#### Returns

\| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;
\| `undefined`
