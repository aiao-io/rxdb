# Oo1ClientLoadOptions

Defined in: [rx-adapter-sqlite-core/src/Oo1ClientBase.ts:61](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L61)

`Oo1ClientBase.init` 接受的运行期选项。
子类可通过泛型扩展（如 `WaSqliteLoadOptions extends Oo1ClientLoadOptions`）。

## Properties

### batchTimeout? \{#batchtimeout\}

```ts
batchTimeout?: number;
```

Defined in: [rx-adapter-sqlite-core/src/Oo1ClientBase.ts:64](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L64)

---

### cacheSizeKb? \{#cachesizekb\}

```ts
cacheSizeKb?: number;
```

Defined in: [rx-adapter-sqlite-core/src/Oo1ClientBase.ts:63](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L63)

---

### opfs? \{#opfs\}

```ts
opfs?: boolean;
```

Defined in: [rx-adapter-sqlite-core/src/Oo1ClientBase.ts:62](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L62)

---

### opfsFallback? \{#opfsfallback\}

```ts
opfsFallback?: OpfsFallback;
```

Defined in: [rx-adapter-sqlite-core/src/Oo1ClientBase.ts:66](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/Oo1ClientBase.ts#L66)

#### Default

```ts
'throw';
```
