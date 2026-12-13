# MiniProgramFileVFS

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:123](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L123)

小程序同步文件 VFS 句柄。

## Properties

### lastError \{#lasterror\}

```ts
readonly lastError: Error | null;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:126](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L126)

---

### reserveHeld \{#reserveheld\}

```ts
readonly reserveHeld: boolean;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:133](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L133)

是否占着回滚余量。只有分块布局会占；单文件布局恒为 false。

新建主 journal 前占 2×`chunkBytes`，撞配额时让出给回滚。占不到（配额已满）不阻止打开，
但这时撞配额后的回滚可能没空间，调用方据此决定要不要先腾空间。

---

### root \{#root\}

```ts
readonly root: string;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:125](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L125)

---

### vfs \{#vfs\}

```ts
readonly vfs: SQLiteVFS;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:124](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L124)

## Methods

### clear() \{#clear\}

```ts
clear(): void;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:134](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L134)

#### Returns

`void`
