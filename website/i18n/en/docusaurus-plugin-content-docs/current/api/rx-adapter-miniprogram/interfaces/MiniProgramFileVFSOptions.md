# MiniProgramFileVFSOptions

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:109](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L109)

平台无关的小程序文件 VFS 配置。

## Properties

### databaseName \{#databasename\}

```ts
databaseName: string;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:115](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L115)

用于清理数据库文件的名称。

---

### fileSystem? \{#filesystem\}

```ts
fileSystem?: MiniProgramFileSystemManager;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:119](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L119)

测试或宿主注入的文件系统，优先于 `host.getFileSystemManager()`。

---

### host \{#host\}

```ts
host: MiniProgramHost;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:111](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L111)

小程序宿主，提供同步文件系统、默认目录与报错名称。

---

### name? \{#name\}

```ts
name?: string;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:117](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L117)

VFS 名称。默认 `${host.platform}-file`。

---

### root? \{#root\}

```ts
root?: string;
```

Defined in: [packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts:113](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/wechat-file-vfs.ts#L113)

数据库文件目录。默认 `${host.userDataPath}/rxdb-wa-sqlite`。
