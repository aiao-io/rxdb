# DevToolsNativeEntry

Defined in: [packages/rx-devtools/src/native/native-files-provider.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/native/native-files-provider.ts#L42)

一条原生目录项。

## Properties

### kind \{#kind\}

```ts
readonly kind: "file" | "directory";
```

Defined in: [packages/rx-devtools/src/native/native-files-provider.ts:46](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/native/native-files-provider.ts#L46)

条目类型。

---

### lastModified \{#lastmodified\}

```ts
readonly lastModified: number;
```

Defined in: [packages/rx-devtools/src/native/native-files-provider.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/native/native-files-provider.ts#L50)

最后修改时间（epoch 毫秒）。

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [packages/rx-devtools/src/native/native-files-provider.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/native/native-files-provider.ts#L44)

条目在所属目录内的逻辑名。

---

### size \{#size\}

```ts
readonly size: number;
```

Defined in: [packages/rx-devtools/src/native/native-files-provider.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/native/native-files-provider.ts#L48)

字节数；目录恒为 0。
