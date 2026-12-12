# AdapterEncryptionFacade

Defined in: [rx-adapter-pglite/src/RxDBAdapterPGlite.ts:158](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/RxDBAdapterPGlite.ts#L158)

暴露在 `adapter.encryption` 上的开发者门面，内部转发给 `Keyring`。
如果数据库中没有实体声明加密列，所有方法都会抛
`EncryptedConfigurationError(code: 'no_encrypted_columns')`。

## Properties

### isLocked \{#islocked\}

```ts
readonly isLocked: boolean;
```

Defined in: [rx-adapter-pglite/src/RxDBAdapterPGlite.ts:161](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/RxDBAdapterPGlite.ts#L161)

---

### lockChange$ \{#lockchange\}

```ts
readonly lockChange$: Observable<boolean>;
```

Defined in: [rx-adapter-pglite/src/RxDBAdapterPGlite.ts:162](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/RxDBAdapterPGlite.ts#L162)

## Methods

### lock() \{#lock\}

```ts
lock(): void;
```

Defined in: [rx-adapter-pglite/src/RxDBAdapterPGlite.ts:160](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/RxDBAdapterPGlite.ts#L160)

#### Returns

`void`

---

### unlock() \{#unlock\}

```ts
unlock(opts): Promise<void>;
```

Defined in: [rx-adapter-pglite/src/RxDBAdapterPGlite.ts:159](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/RxDBAdapterPGlite.ts#L159)

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `opts`    | [`UnlockOptions`](/api/rx-adapter-encrypted/type-aliases/UnlockOptions.md) |

#### Returns

`Promise`&lt;`void`&gt;
