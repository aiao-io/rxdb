# WaSqliteVfsConfig

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L24)

wa-sqlite VFS 的只读能力与加载配置。

## Properties

### async \{#async\}

```ts
readonly async: boolean;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:34](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L34)

是否支持 asyncify wasm 构建。

---

### jsContext \{#jscontext\}

```ts
readonly jsContext: boolean;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L40)

是否支持 Window 等普通 JavaScript 上下文。

---

### multipleConnections \{#multipleconnections\}

```ts
readonly multipleConnections: boolean;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L42)

是否支持多个连接共享同一存储。

---

### name \{#name\}

```ts
readonly name: SupportVFS;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L26)

VFS 预设名称。

---

### sharedWorker \{#sharedworker\}

```ts
readonly sharedWorker: boolean;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L38)

是否支持 SharedWorker。

---

### sync \{#sync\}

```ts
readonly sync: boolean;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L32)

是否支持同步 wasm 构建。

---

### vfsModule \{#vfsmodule\}

```ts
readonly vfsModule: () => Promise<WaSqliteVfsFactory>;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L28)

加载上游 VFS 工厂。

#### Returns

`Promise`&lt;[`WaSqliteVfsFactory`](/api/rx-adapter-wa-sqlite/interfaces/WaSqliteVfsFactory.md)&gt;

---

### vfsOptions? \{#vfsoptions\}

```ts
readonly vfsOptions?: Readonly<{
  lockPolicy?: string;
  lockTimeout?: number;
}>;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L30)

传给 VFS 工厂的固定选项。

---

### worker \{#worker\}

```ts
readonly worker: boolean;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L36)

是否支持 dedicated Worker。
