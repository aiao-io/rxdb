# UploadOptions

Defined in: [rxio-plugin-storage/src/storage.helpers.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/storage.helpers.ts#L45)

文件上传选项。

## Properties

### overwrite? \{#overwrite\}

```ts
overwrite?: boolean;
```

Defined in: [rxio-plugin-storage/src/storage.helpers.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/storage.helpers.ts#L49)

同路径已存在时是否原位替换内容并递增 `contentVersion`。

---

### path? \{#path\}

```ts
path?: string;
```

Defined in: [rxio-plugin-storage/src/storage.helpers.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/storage.helpers.ts#L47)

目标目录；默认值为根目录 `/`。
