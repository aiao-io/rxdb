# AdapterEncryptionFacade

Defined in: [rxio-adapter-pglite/src/RxDBAdapterPGlite.ts:156](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/RxDBAdapterPGlite.ts#L156)

暴露在 `adapter.encryption` 上的开发者门面，内部转发给 `Keyring`。
如果数据库中没有实体声明加密列，所有方法都会抛
`EncryptedConfigurationError(code: 'no_encrypted_columns')`。

## Properties

### isLocked \{#islocked\}

```ts
readonly isLocked: boolean;
```

Defined in: [rxio-adapter-pglite/src/RxDBAdapterPGlite.ts:159](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/RxDBAdapterPGlite.ts#L159)

---

### lockChange$ \{#lockchange\}

```ts
readonly lockChange$: Observable<boolean>;
```

Defined in: [rxio-adapter-pglite/src/RxDBAdapterPGlite.ts:160](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/RxDBAdapterPGlite.ts#L160)

## Methods

### lock() \{#lock\}

```ts
lock(): void;
```

Defined in: [rxio-adapter-pglite/src/RxDBAdapterPGlite.ts:158](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/RxDBAdapterPGlite.ts#L158)

#### Returns

`void`

---

### unlock() \{#unlock\}

```ts
unlock(opts): Promise<void>;
```

Defined in: [rxio-adapter-pglite/src/RxDBAdapterPGlite.ts:157](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/RxDBAdapterPGlite.ts#L157)

#### Parameters

| Parameter | Type                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `opts`    | [`UnlockOptions`](/api/rxio-adapter-encrypted/type-aliases/UnlockOptions.md) |

#### Returns

`Promise`&lt;`void`&gt;
