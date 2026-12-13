# StorageFileEntry

Defined in: [packages/rx-plugin-storage/src/storage.helpers.ts:148](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/storage.helpers.ts#L148)

浏览目录时返回的文件条目。

## Properties

### kind \{#kind\}

```ts
kind: 'file';
```

Defined in: [packages/rx-plugin-storage/src/storage.helpers.ts:150](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/storage.helpers.ts#L150)

用于可辨识联合的文件标记。

---

### meta \{#meta\}

```ts
meta: StorageFileMeta;
```

Defined in: [packages/rx-plugin-storage/src/storage.helpers.ts:156](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/storage.helpers.ts#L156)

与 OPFS 文件对应的持久化 metadata。

---

### name \{#name\}

```ts
name: string;
```

Defined in: [packages/rx-plugin-storage/src/storage.helpers.ts:152](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/storage.helpers.ts#L152)

文件名称。

---

### path \{#path\}

```ts
path: string;
```

Defined in: [packages/rx-plugin-storage/src/storage.helpers.ts:154](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/storage.helpers.ts#L154)

以 `/` 开头的 storage 绝对路径。
