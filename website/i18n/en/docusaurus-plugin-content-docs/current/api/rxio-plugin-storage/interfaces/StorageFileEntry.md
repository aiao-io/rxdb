# StorageFileEntry

Defined in: [rxio-plugin-storage/src/storage.helpers.ts:148](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/storage.helpers.ts#L148)

浏览目录时返回的文件条目。

## Properties

### kind \{#kind\}

```ts
kind: 'file';
```

Defined in: [rxio-plugin-storage/src/storage.helpers.ts:150](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/storage.helpers.ts#L150)

用于可辨识联合的文件标记。

---

### meta \{#meta\}

```ts
meta: StorageFileMeta;
```

Defined in: [rxio-plugin-storage/src/storage.helpers.ts:156](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/storage.helpers.ts#L156)

与 OPFS 文件对应的持久化 metadata。

---

### name \{#name\}

```ts
name: string;
```

Defined in: [rxio-plugin-storage/src/storage.helpers.ts:152](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/storage.helpers.ts#L152)

文件名称。

---

### path \{#path\}

```ts
path: string;
```

Defined in: [rxio-plugin-storage/src/storage.helpers.ts:154](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/storage.helpers.ts#L154)

以 `/` 开头的 storage 绝对路径。
