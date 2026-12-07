# EntityTableProps

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L60)

[EntityTable](/api/rxio-model-react/variables/EntityTable.md) 的 props。

## Properties

### cellClearable? \{#cellclearable\}

```ts
cellClearable?: (record, field) => boolean;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:78](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L78)

业务层回调判断单元格是否可清空（返回 false 跳过）。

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

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L74)

单元格错误检测器（悬停时显示 tooltip）。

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

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L64)

列定义。

---

### emptyState? \{#emptystate\}

```ts
emptyState?: ReactNode;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:84](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L84)

空态插槽（有内容时替代默认空态）。

---

### idField? \{#idfield\}

```ts
idField?: string;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L68)

主键字段名，缺省 `'id'`。

---

### isDarkMode? \{#isdarkmode\}

```ts
isDarkMode?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L66)

暗色模式；缺省时自动探测（data-theme / prefers-color-scheme）。

---

### loading? \{#loading\}

```ts
loading?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:76](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L76)

是否显示加载态。

---

### loadingMore? \{#loadingmore\}

```ts
loadingMore?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:82](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L82)

加载更多中状态（已有数据，底部小 spinner，不拦截滚动）。

---

### loadMore? \{#loadmore\}

```ts
loadMore?: () => void;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:80](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L80)

触底时加载更多数据的回调。

#### Returns

`void`

---

### nonClearableFields? \{#nonclearablefields\}

```ts
nonClearableFields?: ReadonlySet<string>;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:70](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L70)

不可清空的字段集合（Delete 清空时跳过）。

---

### onBatchUpdated? \{#onbatchupdated\}

```ts
onBatchUpdated?: (mutations) => void;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:92](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L92)

批量变更（剪贴板粘贴 / Delete 清空）。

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

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:86](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L86)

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

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:90](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L90)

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

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L88)

行删除（delete-action 图标）。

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

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:98](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L98)

单行拖放：被拖行与落点前后邻居（US-028）。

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

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:94](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L94)

行重排（列头拖拽）。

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

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:100](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L100)

触底且未提供 loadMore 时输出。

#### Returns

`void`

---

### onSortClicked? \{#onsortclicked\}

```ts
onSortClicked?: (event) => void;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:102](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L102)

列头排序点击；业务层接管查询排序，表格不执行客户端排序。

#### Parameters

| Parameter     | Type                                          |
| ------------- | --------------------------------------------- |
| `event`       | \{ `field`: `unknown`; `order`: `unknown`; \} |
| `event.field` | `unknown`                                     |
| `event.order` | `unknown`                                     |

#### Returns

`void`

---

### records \{#records\}

```ts
records: EntityTableRecord[];
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:62](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L62)

表格记录。

---

### rowDragEnabled? \{#rowdragenabled\}

```ts
rowDragEnabled?: boolean;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L96)

是否显示行拖动手柄，缺省 `true`；运行时切换即时生效（建表需开启 `rowSeriesNumber.dragOrder`）。

---

### tableOptions? \{#tableoptions\}

```ts
tableOptions?: Partial<ListTableConstructorOptions>;
```

Defined in: [rxio-model-react/src/entity-table/entity-table.tsx:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-table/entity-table.tsx#L72)

透传给 VTable 的额外表格选项。
