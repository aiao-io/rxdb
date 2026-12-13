# SqliteBackendOptions

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts:35](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts#L35)

打开 SQLite 后端的选项

## Properties

### cacheSizeKb? \{#cachesizekb\}

```ts
cacheSizeKb?: number;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts#L45)

SQLite 页缓存大小（KB，默认 51200）

---

### locateFile? \{#locatefile\}

```ts
locateFile?: (name) => string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts#L43)

WASM 文件路径解析器

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |

#### Returns

`string`

---

### opfs? \{#opfs\}

```ts
opfs?: boolean;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts#L39)

启用 OPFS 持久化（仅 Worker）

---

### vfs? \{#vfs\}

```ts
vfs?: string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts:37](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts#L37)

虚拟文件系统名

---

### wasmPath? \{#wasmpath\}

```ts
wasmPath?: string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts#L41)

自定义 WASM 文件路径
