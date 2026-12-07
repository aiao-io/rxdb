# DesktopHostFileStat

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:323](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L323)

单个路径的元信息；目标不存在时以 `null` 表达，而不是错误。

## Properties

### kind \{#kind\}

```ts
readonly kind: "file" | "directory";
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:324](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L324)

---

### lastModified \{#lastmodified\}

```ts
readonly lastModified: number;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:328](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L328)

最后修改时间（epoch 毫秒）。

---

### size \{#size\}

```ts
readonly size: number;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:326](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L326)

文件字节数；目录恒为 0。
