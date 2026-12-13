# Oo1ClientLoadOptions

Defined in: [packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts:61](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L61)

`Oo1ClientBase.init` 接受的运行期选项。
子类可通过泛型扩展（如 `WaSqliteLoadOptions extends Oo1ClientLoadOptions`）。

## Properties

### batchTimeout? \{#batchtimeout\}

```ts
batchTimeout?: number;
```

Defined in: [packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L64)

---

### cacheSizeKb? \{#cachesizekb\}

```ts
cacheSizeKb?: number;
```

Defined in: [packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L63)

---

### opfs? \{#opfs\}

```ts
opfs?: boolean;
```

Defined in: [packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts:62](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L62)

---

### opfsFallback? \{#opfsfallback\}

```ts
opfsFallback?: OpfsFallback;
```

Defined in: [packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts:66](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L66)

#### Default

```ts
'throw';
```
