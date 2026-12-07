# SearchResult

Defined in: [rxio-plugin-search/dist/types.d.ts:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L56)

单条搜索命中。

## Properties

### collection \{#collection\}

```ts
collection: string;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L60)

collection 表名

---

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L58)

命中记录所在实体名（如 `Article`、`Comment`）

---

### id \{#id\}

```ts
id: string;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:62](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L62)

记录主键（string 化）

---

### matchedField \{#matchedfield\}

```ts
matchedField: string;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L66)

命中字段名

---

### rank \{#rank\}

```ts
rank: number;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L64)

BM25 rank，值越小越相关

---

### snippet \{#snippet\}

```ts
snippet: string;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L68)

从原文截取的可读摘要（无 HTML / Markdown 标记）
