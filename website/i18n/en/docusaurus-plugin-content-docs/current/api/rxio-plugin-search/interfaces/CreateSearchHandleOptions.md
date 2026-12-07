# CreateSearchHandleOptions

Defined in: [rxio-plugin-search/src/core/search-handle.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-handle.ts#L47)

SearchHandle 工厂配置。

## Properties

### debounceMs? \{#debouncems\}

```ts
readonly debounceMs?: number;
```

Defined in: [rxio-plugin-search/src/core/search-handle.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-handle.ts#L55)

防抖（ms），默认 300；0 → 直通

---

### initialQuery? \{#initialquery\}

```ts
readonly initialQuery?: string;
```

Defined in: [rxio-plugin-search/src/core/search-handle.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-handle.ts#L57)

初始查询；触发一次立即 loading

---

### isSearchableQuery? \{#issearchablequery\}

```ts
readonly isSearchableQuery?: (query) => boolean;
```

Defined in: [rxio-plugin-search/src/core/search-handle.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-handle.ts#L51)

在进入 loading 前判定查询是否含有可索引 token；false 直接回到 idle。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `query`   | `string` |

#### Returns

`boolean`

---

### performSearch \{#performsearch\}

```ts
readonly performSearch: PerformSearch;
```

Defined in: [rxio-plugin-search/src/core/search-handle.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-handle.ts#L49)

底层搜索执行

---

### querySource? \{#querysource\}

```ts
readonly querySource?: Observable<string>;
```

Defined in: [rxio-plugin-search/src/core/search-handle.ts:53](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-handle.ts#L53)

外部查询词流；错误进入 [SearchHandle.error$](/api/rxio-plugin-search/interfaces/SearchHandle.md#error)，完成后句柄仍可命令式使用。

---

### refreshAuditMs? \{#refreshauditms\}

```ts
readonly refreshAuditMs?: number;
```

Defined in: [rxio-plugin-search/src/core/search-handle.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-handle.ts#L72)

数据变更重查的合并窗口（ms），默认 80；`0` → 逐事件直通。

#### Remarks

数据变更走的是绕过 `debounceMs` 的直通通道（这是刻意设计），但**绕过防抖不等于不要节流**：
一次重查会展开成 `collections × fields` 条并发 `rawQuery`，批量导入产生几百个实体事件时
就是数千条 SQL 灌进单线程的 sqlite-wasm worker。窗口内的多次变更合并成一次重查。

---

### subscribeDataChanges? \{#subscribedatachanges\}

```ts
readonly subscribeDataChanges?: (onChange) => () => void;
```

Defined in: [rxio-plugin-search/src/core/search-handle.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-handle.ts#L63)

订阅数据源变更通知（entity 事件）。返回解绑函数。

实现侧应过滤只有插件覆盖范围内的 collection 才回调；本工厂不感知具体 collection。

#### Parameters

| Parameter  | Type         |
| ---------- | ------------ |
| `onChange` | () => `void` |

#### Returns

() => `void`
