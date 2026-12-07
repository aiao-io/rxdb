# EncryptionContext

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L49)

加密上下文，贯穿所有可能接触加密列的 PGlite 辅助函数。
当数据库没有加密列时 keyring 为 `null`，辅助函数走明文分支。
与 sqlite-core 的 `EncryptionContext` 结构保持一致。

## Properties

### envelopePassthrough? \{#envelopepassthrough\}

```ts
envelopePassthrough?: boolean;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L57)

加密列的值已是信封：原样写下、不加密，遇到不是信封的值直接抛（只读检出位建快照，US-313）。
打开时不碰密钥环。

---

### keyring \{#keyring\}

```ts
keyring: Keyring | null;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L50)

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L51)

---

### resolveEntityMetadata? \{#resolveentitymetadata\}

```ts
resolveEntityMetadata?: (entity, namespace) =>
  | Readonly<EntityMetadataType>
  | undefined;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:52](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L52)

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `entity`    | `string` |
| `namespace` | `string` |

#### Returns

\| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;
\| `undefined`
