# SearchOptions

Defined in: [rxio-plugin-search/dist/types.d.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L7)

单次搜索请求的可调参数；可覆盖 [SearchPluginOptions](/api/rxio-plugin-search/interfaces/SearchPluginOptions.md) 全局默认。

## Properties

### collections? \{#collections\}

```ts
collections?: readonly string[];
```

Defined in: [rxio-plugin-search/dist/types.d.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L18)

限定参与聚合的 collection（接受实体名或表名）；默认聚合插件级排除规则之外的
全部 searchable collection。包含未知名称或解析后范围为空时抛错（fail-fast）。

---

### debounce? \{#debounce\}

```ts
debounce?: number;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L9)

输入防抖窗口（ms）；默认 300，传 `0` 关闭防抖

---

### initialQuery? \{#initialquery\}

```ts
initialQuery?: string;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L20)

订阅初次建立时立即执行的初始查询

---

### pageSize? \{#pagesize\}

```ts
pageSize?: number;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L11)

单页返回条数；默认 50

---

### snippetLength? \{#snippetlength\}

```ts
snippetLength?: number;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L13)

命中片段长度（字符数）；默认 120
