# SqliteCoreKeyringStorage

Defined in: [packages/rx-adapter-sqlite-core/src/keyring/sqlite-core-keyring-storage.ts:43](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/keyring/sqlite-core-keyring-storage.ts#L43)

Persists the keyring singleton row into the SQLite database that comes with the adapter.
Used by both the wa-sqlite and sqliteai subclasses.

## Implements

- [`KeyringStorageBinding`](../../rx-adapter-encrypted/interfaces/KeyringStorageBinding.md)

## Constructors

### Constructor

```ts
new SqliteCoreKeyringStorage(adapter): SqliteCoreKeyringStorage;
```

Defined in: [packages/rx-adapter-sqlite-core/src/keyring/sqlite-core-keyring-storage.ts:46](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/keyring/sqlite-core-keyring-storage.ts#L46)

#### Parameters

| Parameter | Type                                                |
| --------- | --------------------------------------------------- |
| `adapter` | [`RxDBAdapterSqliteBase`](RxDBAdapterSqliteBase.md) |

#### Returns

`SqliteCoreKeyringStorage`

## Methods

### readSingleton() \{#readsingleton\}

```ts
readSingleton(): Promise<
  | KeyringRow
  | null>;
```

Defined in: [packages/rx-adapter-sqlite-core/src/keyring/sqlite-core-keyring-storage.ts:48](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/keyring/sqlite-core-keyring-storage.ts#L48)

Returns the singleton row; returns `null` when the keyring table is empty.

#### Returns

`Promise`&lt;
\| [`KeyringRow`](../../rx-adapter-encrypted/interfaces/KeyringRow.md)
\| `null`&gt;

#### Implementation of

[`KeyringStorageBinding`](../../rx-adapter-encrypted/interfaces/KeyringStorageBinding.md).[`readSingleton`](../../rx-adapter-encrypted/interfaces/KeyringStorageBinding.md#readsingleton)

---

### writeSingleton() \{#writesingleton\}

```ts
writeSingleton(row): Promise<void>;
```

Defined in: [packages/rx-adapter-sqlite-core/src/keyring/sqlite-core-keyring-storage.ts:65](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/keyring/sqlite-core-keyring-storage.ts#L65)

Inserts the singleton row. If the row already exists, the implementation must throw
`EncryptedConfigurationError(code: 'keyring_singleton_conflict')`
(using `INSERT OR FAIL` / `INSERT … ON CONFLICT DO NOTHING` + verification).

#### Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `row`     | [`KeyringRow`](../../rx-adapter-encrypted/interfaces/KeyringRow.md) |

#### Returns

`Promise`&lt;`void`&gt;

#### Implementation of

[`KeyringStorageBinding`](../../rx-adapter-encrypted/interfaces/KeyringStorageBinding.md).[`writeSingleton`](../../rx-adapter-encrypted/interfaces/KeyringStorageBinding.md#writesingleton)
