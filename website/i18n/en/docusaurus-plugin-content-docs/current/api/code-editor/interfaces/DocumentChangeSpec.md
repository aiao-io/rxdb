# DocumentChangeSpec

Defined in: [document-sync.ts:20](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/document-sync.ts#L20)

一次文档替换的范围与内容，字段与 CodeMirror 的 `ChangeSpec` 兼容。

## Properties

### from \{#from\}

```ts
readonly from: number;
```

Defined in: [document-sync.ts:22](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/document-sync.ts#L22)

替换起点（含）。

---

### insert \{#insert\}

```ts
readonly insert: string;
```

Defined in: [document-sync.ts:26](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/document-sync.ts#L26)

替换进去的文本。

---

### to \{#to\}

```ts
readonly to: number;
```

Defined in: [document-sync.ts:24](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/document-sync.ts#L24)

替换终点（不含），基于**替换前**的文档坐标。
