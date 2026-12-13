# SearchOptions

Defined in: [packages/rx-plugin-search/src/types.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L8)

单次搜索请求的可调参数；可覆盖 [SearchPluginOptions](/api/rx-plugin-search/interfaces/SearchPluginOptions.md) 全局默认。

## Properties

### collections? \{#collections\}

```ts
collections?: readonly string[];
```

Defined in: [packages/rx-plugin-search/src/types.ts:19](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L19)

限定参与聚合的 collection（接受实体名或表名）；默认聚合插件级排除规则之外的
全部 searchable collection。包含未知名称或解析后范围为空时抛错（fail-fast）。

---

### debounce? \{#debounce\}

```ts
debounce?: number;
```

Defined in: [packages/rx-plugin-search/src/types.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L10)

输入防抖窗口（ms）；默认 300，传 `0` 关闭防抖

---

### initialQuery? \{#initialquery\}

```ts
initialQuery?: string;
```

Defined in: [packages/rx-plugin-search/src/types.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L21)

订阅初次建立时立即执行的初始查询

---

### pageSize? \{#pagesize\}

```ts
pageSize?: number;
```

Defined in: [packages/rx-plugin-search/src/types.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L12)

单页返回条数；默认 50

---

### snippetLength? \{#snippetlength\}

```ts
snippetLength?: number;
```

Defined in: [packages/rx-plugin-search/src/types.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L14)

命中片段长度（字符数）；默认 120
