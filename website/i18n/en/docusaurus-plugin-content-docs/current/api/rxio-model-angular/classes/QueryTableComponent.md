# QueryTableComponent

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L39)

集成查询构建器的实体表格组件

在实体表格上方提供筛选区域位置（通过内容投影），
将 rxio-query-builder 的查询结果传递给底层 EntityTableComponent。

使用方式：

```html
<rxio-query-table [columns]="columns" [records]="filteredRecords()">
  <div filterBar>
    <rxio-query-builder (queryChange)="onQueryChange($event)" [fields]="fields" />
  </div>
  <div emptyState>暂无数据</div>
</rxio-query-table>
```

## Implements

- [`QueryTableHandle`](/api/rxio-model-angular/type-aliases/QueryTableHandle.md)

## Constructors

### Constructor

```ts
new QueryTableComponent(): QueryTableComponent;
```

#### Returns

`QueryTableComponent`

## Properties

### batchUpdated \{#batchupdated\}

```ts
readonly batchUpdated: OutputEmitterRef<BatchChangeItem[]>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L68)

---

### cellChanged \{#cellchanged\}

```ts
readonly cellChanged: OutputEmitterRef<CellChangeEvent>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:65](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L65)

---

### cellClearable \{#cellclearable\}

```ts
readonly cellClearable: InputSignal<((record, field) => boolean) | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:48](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L48)

业务层回调判断单元格是否可清空

---

### cellErrorDetector \{#cellerrordetector\}

```ts
readonly cellErrorDetector: InputSignal<((record, field) => string | null) | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:45](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L45)

---

### columns \{#columns\}

```ts
readonly columns: InputSignal<ColumnsDefine | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L41)

---

### entityTable \{#entitytable\}

```ts
readonly entityTable: Signal<EntityTableComponent | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L75)

---

### filteredCount \{#filteredcount\}

```ts
readonly filteredCount: InputSignal<number | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L55)

筛选后结果数

---

### iconClicked \{#iconclicked\}

```ts
readonly iconClicked: OutputEmitterRef<{
  name: string;
  record: EntityTableRecord;
}>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L67)

---

### idField \{#idfield\}

```ts
readonly idField: InputSignal<string>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:42](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L42)

---

### isDarkMode \{#isdarkmode\}

```ts
readonly isDarkMode: InputSignal<boolean | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L46)

---

### loading \{#loading\}

```ts
readonly loading: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L57)

是否显示加载状态

---

### loadingMore \{#loadingmore\}

```ts
readonly loadingMore: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L59)

加载更多中（已有数据，底部小 spinner，不拦截滚动）

---

### loadMore \{#loadmore\}

```ts
readonly loadMore: InputSignal<(() => void) | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L61)

触底时加载更多数据的回调，透传给 EntityTableComponent

---

### nonClearableFields \{#nonclearablefields\}

```ts
readonly nonClearableFields: InputSignal<ReadonlySet<string>>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L43)

---

### queryActive \{#queryactive\}

```ts
readonly queryActive: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L51)

查询条件是否激活（显示筛选状态标签）

---

### records \{#records\}

```ts
readonly records: InputSignal<EntityTableRecord[]>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:40](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L40)

---

### rowDeleted \{#rowdeleted\}

```ts
readonly rowDeleted: OutputEmitterRef<EntityTableRecord>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L66)

---

### rowDragEnabled \{#rowdragenabled\}

```ts
readonly rowDragEnabled: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L63)

是否显示行拖动手柄，缺省 `true`，透传给 EntityTableComponent

---

### rowMoved \{#rowmoved\}

```ts
readonly rowMoved: OutputEmitterRef<RowMoveEvent>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L71)

单行拖放：被拖行与落点前后邻居

---

### rowReordered \{#rowreordered\}

```ts
readonly rowReordered: OutputEmitterRef<string[]>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:69](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L69)

---

### scrollNearBottom \{#scrollnearbottom\}

```ts
readonly scrollNearBottom: OutputEmitterRef<void>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L72)

---

### sortClicked \{#sortclicked\}

```ts
readonly sortClicked: OutputEmitterRef<{
  field: unknown;
  order: unknown;
}>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L73)

---

### statusText \{#statustext\}

```ts
readonly statusText: Signal<string>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L77)

---

### tableOptions \{#tableoptions\}

```ts
readonly tableOptions: InputSignal<Partial<ListTableConstructorOptions> | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L44)

---

### totalCount \{#totalcount\}

```ts
readonly totalCount: InputSignal<number | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:53](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L53)

结果总数（显示在筛选状态栏中）

## Accessors

### tableInstance \{#tableinstance\}

#### Get Signature

```ts
get tableInstance(): ListTableAll | null;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:85](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L85)

当前 VTable 表格实例；未初始化时为 `null`。

##### Returns

`ListTableAll` \| `null`

#### Implementation of

`QueryTableHandle.tableInstance`

## Methods

### changeCellValue() \{#changecellvalue\}

```ts
changeCellValue(
   col,
   row,
   value
): void;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:89](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L89)

从业务层回滚单元格值（校验失败时恢复原值）。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `col`     | `number`  |
| `row`     | `number`  |
| `value`   | `unknown` |

#### Returns

`void`

#### Implementation of

`QueryTableHandle.changeCellValue`

---

### redrawTheme() \{#redrawtheme\}

```ts
redrawTheme(): void;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L93)

用当前暗色模式与 CSS 变量重绘主题。

#### Returns

`void`

#### Implementation of

`QueryTableHandle.redrawTheme`

---

### restoreRecords() \{#restorerecords\}

```ts
restoreRecords(): void;
```

Defined in: [rxio-model-angular/src/entity-table/query-table/query-table.component.ts:98](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/query-table/query-table.component.ts#L98)

把行恢复成最近一次交给表格的顺序（委托给内部实体表格）

#### Returns

`void`

#### Implementation of

`QueryTableHandle.restoreRecords`
