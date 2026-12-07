# QueryTableProps

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L23)

[QueryTable](/api/rxio-model-react/variables/QueryTable.md) 的 props。

## Properties

### cellClearable? \{#cellclearable\}

```ts
cellClearable?: (record, field) => boolean;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L39)

业务层回调判断单元格是否可清空。

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `record`  | `Record`&lt;`string`, `unknown`&gt; |
| `field`   | `string`                            |

#### Returns

`boolean`

---

### cellErrorDetector? \{#cellerrordetector\}

```ts
cellErrorDetector?: (record, field) => string | null;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L35)

单元格错误检测器。

#### Parameters

| Parameter | Type                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `record`  | [`EntityTableRecord`](/api/rxio-model-react/interfaces/EntityTableRecord.md) |
| `field`   | `string`                                                                     |

#### Returns

`string` \| `null`

---

### columns \{#columns\}

```ts
columns: ColumnsDefine;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L27)

列定义。

---

### emptyState? \{#emptystate\}

```ts
emptyState?: ReactNode;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L55)

空态插槽（对应 Angular 的 `[emptyState]` 内容投影）。

---

### filterBar? \{#filterbar\}

```ts
filterBar?: ReactNode;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:53](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L53)

筛选栏插槽（对应 Angular 的 `[filterBar]` 内容投影）。

---

### filteredCount? \{#filteredcount\}

```ts
filteredCount?: number;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L45)

筛选后结果数。

---

### idField? \{#idfield\}

```ts
idField?: string;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L29)

主键字段名，缺省 `'id'`。

---

### isDarkMode? \{#isdarkmode\}

```ts
isDarkMode?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L37)

暗色模式；缺省时自动探测。

---

### loading? \{#loading\}

```ts
loading?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L47)

是否显示加载状态。

---

### loadingMore? \{#loadingmore\}

```ts
loadingMore?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L49)

加载更多中。

---

### loadMore? \{#loadmore\}

```ts
loadMore?: () => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L51)

触底时加载更多数据的回调，透传给 EntityTable。

#### Returns

`void`

---

### nonClearableFields? \{#nonclearablefields\}

```ts
nonClearableFields?: ReadonlySet<string>;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L31)

不可清空的字段集合。

---

### onBatchUpdated? \{#onbatchupdated\}

```ts
onBatchUpdated?: (mutations) => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L63)

批量变更。

#### Parameters

| Parameter   | Type                                                                       |
| ----------- | -------------------------------------------------------------------------- |
| `mutations` | [`BatchChangeItem`](/api/rxio-model-react/interfaces/BatchChangeItem.md)[] |

#### Returns

`void`

---

### onCellChanged? \{#oncellchanged\}

```ts
onCellChanged?: (event) => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L57)

单元格变更。

#### Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `event`   | [`CellChangeEvent`](/api/rxio-model-react/interfaces/CellChangeEvent.md) |

#### Returns

`void`

---

### onIconClicked? \{#oniconclicked\}

```ts
onIconClicked?: (event) => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L61)

非删除类图标点击。

#### Parameters

| Parameter      | Type                                                                                                            |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| `event`        | \{ `name`: `string`; `record`: [`EntityTableRecord`](/api/rxio-model-react/interfaces/EntityTableRecord.md); \} |
| `event.name`   | `string`                                                                                                        |
| `event.record` | [`EntityTableRecord`](/api/rxio-model-react/interfaces/EntityTableRecord.md)                                    |

#### Returns

`void`

---

### onRowDeleted? \{#onrowdeleted\}

```ts
onRowDeleted?: (record) => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:59](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L59)

行删除。

#### Parameters

| Parameter | Type                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `record`  | [`EntityTableRecord`](/api/rxio-model-react/interfaces/EntityTableRecord.md) |

#### Returns

`void`

---

### onRowMoved? \{#onrowmoved\}

```ts
onRowMoved?: (move) => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:69](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L69)

单行拖放：被拖行与落点前后邻居。

#### Parameters

| Parameter | Type                                                               |
| --------- | ------------------------------------------------------------------ |
| `move`    | [`RowMoveEvent`](/api/rxio-model-react/interfaces/RowMoveEvent.md) |

#### Returns

`void`

---

### onRowReordered? \{#onrowreordered\}

```ts
onRowReordered?: (orderedIds) => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:65](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L65)

行重排。

#### Parameters

| Parameter    | Type       |
| ------------ | ---------- |
| `orderedIds` | `string`[] |

#### Returns

`void`

---

### onScrollNearBottom? \{#onscrollnearbottom\}

```ts
onScrollNearBottom?: () => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:71](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L71)

触底且未提供 loadMore 时输出。

#### Returns

`void`

---

### onSortClicked? \{#onsortclicked\}

```ts
onSortClicked?: (event) => void;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L73)

列头排序点击。

#### Parameters

| Parameter     | Type                                          |
| ------------- | --------------------------------------------- |
| `event`       | \{ `field`: `unknown`; `order`: `unknown`; \} |
| `event.field` | `unknown`                                     |
| `event.order` | `unknown`                                     |

#### Returns

`void`

---

### queryActive? \{#queryactive\}

```ts
queryActive?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L41)

查询条件是否激活（显示筛选状态标签）。

---

### records \{#records\}

```ts
records: EntityTableRecord[];
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L25)

表格记录。

---

### rowDragEnabled? \{#rowdragenabled\}

```ts
rowDragEnabled?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:67](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L67)

是否显示行拖动手柄，缺省 `true`。

---

### tableOptions? \{#tableoptions\}

```ts
tableOptions?: Partial<ListTableConstructorOptions>;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L33)

透传给 VTable 的额外表格选项。

---

### totalCount? \{#totalcount\}

```ts
totalCount?: number;
```

Defined in: [rxio-model-react/src/entity-table/query-table.tsx:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/query-table.tsx#L43)

结果总数（显示在筛选状态栏中）。
