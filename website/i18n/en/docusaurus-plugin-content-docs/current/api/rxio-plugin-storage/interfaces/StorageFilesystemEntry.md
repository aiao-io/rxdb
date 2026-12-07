# StorageFilesystemEntry

Defined in: [rxio-plugin-storage/src/filesystem/storage-filesystem.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-storage/src/filesystem/storage-filesystem.ts#L23)

目录条目：只暴露服务层用得到的名称与类型，不泄漏底层句柄。

## Properties

### kind \{#kind\}

```ts
readonly kind: "directory" | "file";
```

Defined in: [rxio-plugin-storage/src/filesystem/storage-filesystem.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-storage/src/filesystem/storage-filesystem.ts#L27)

条目类型。

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [rxio-plugin-storage/src/filesystem/storage-filesystem.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-storage/src/filesystem/storage-filesystem.ts#L25)

条目在所属目录内的名称（逻辑名，已由实现方解码）。
