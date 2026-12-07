# EntityTableComponent

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L77)

通用实体数据表格组件

基于 VTable 提供高性能表格渲染，支持：

- 单元格编辑（文本、开关、复选框、下拉）
- 剪贴板操作（Ctrl+C/V，TSV 格式）
- 拖拽排序
- 键盘导航（Enter 切换开关，Delete 清空单元格）
- 主题系统（daisyUI CSS 变量）
- 校验错误 tooltip

## Implements

- `OnDestroy`
- [`EntityTableHandle`](/api/rxio-model-angular/interfaces/EntityTableHandle.md)

## Constructors

### Constructor

```ts
new EntityTableComponent(): EntityTableComponent;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:146](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L146)

#### Returns

`EntityTableComponent`

## Properties

### batchUpdated \{#batchupdated\}

```ts
readonly batchUpdated: OutputEmitterRef<BatchChangeItem[]>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L124)

---

### cellChanged \{#cellchanged\}

```ts
readonly cellChanged: OutputEmitterRef<CellChangeEvent>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:121](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L121)

---

### cellClearable \{#cellclearable\}

```ts
readonly cellClearable: InputSignal<((record, field) => boolean) | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:112](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L112)

业务层回调判断单元格是否可清空（返回 false 跳过），替代领域特定的硬编码逻辑

---

### cellErrorDetector \{#cellerrordetector\}

```ts
readonly cellErrorDetector: InputSignal<((record, field) => string | null) | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:109](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L109)

---

### cellTooltip \{#celltooltip\}

```ts
readonly cellTooltip: WritableSignal<
  | {
  content: string;
  x: number;
  y: number;
}
  | null>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:132](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L132)

---

### columns \{#columns\}

```ts
readonly columns: InputSignal<ColumnsDefine | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:104](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L104)

---

### headerHeight \{#headerheight\}

```ts
readonly headerHeight: WritableSignal<number>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:133](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L133)

---

### iconClicked \{#iconclicked\}

```ts
readonly iconClicked: OutputEmitterRef<{
  name: string;
  record: EntityTableRecord;
}>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L123)

---

### idField \{#idfield\}

```ts
readonly idField: InputSignal<string>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L106)

---

### isDarkMode \{#isdarkmode\}

```ts
readonly isDarkMode: InputSignal<boolean | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:105](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L105)

---

### loading \{#loading\}

```ts
readonly loading: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:110](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L110)

---

### loadingMore \{#loadingmore\}

```ts
readonly loadingMore: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:116](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L116)

加载更多中状态（已有数据，底部小 spinner，不拦截滚动）

---

### loadMore \{#loadmore\}

```ts
readonly loadMore: InputSignal<(() => void) | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:114](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L114)

触底时加载更多数据的回调，由表格内部在滚动到底部时调用

---

### nonClearableFields \{#nonclearablefields\}

```ts
readonly nonClearableFields: InputSignal<ReadonlySet<string>>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:107](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L107)

---

### records \{#records\}

```ts
readonly records: InputSignal<EntityTableRecord[]>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L103)

---

### rowDeleted \{#rowdeleted\}

```ts
readonly rowDeleted: OutputEmitterRef<EntityTableRecord>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:122](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L122)

---

### rowDragEnabled \{#rowdragenabled\}

```ts
readonly rowDragEnabled: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:118](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L118)

是否显示行拖动手柄，缺省 `true`；运行时切换即时生效（建表需开启 `rowSeriesNumber.dragOrder`）

---

### rowMoved \{#rowmoved\}

```ts
readonly rowMoved: OutputEmitterRef<RowMoveEvent>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:127](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L127)

单行拖放：被拖行与落点前后邻居（US-028）

---

### rowReordered \{#rowreordered\}

```ts
readonly rowReordered: OutputEmitterRef<string[]>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:125](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L125)

---

### scrollNearBottom \{#scrollnearbottom\}

```ts
readonly scrollNearBottom: OutputEmitterRef<void>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:128](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L128)

---

### sortClicked \{#sortclicked\}

```ts
readonly sortClicked: OutputEmitterRef<{
  field: unknown;
  order: unknown;
}>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:130](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L130)

列头排序点击；业务层接管查询排序，表格不执行客户端排序

---

### tableContainer \{#tablecontainer\}

```ts
readonly tableContainer: Signal<ElementRef<HTMLDivElement> | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:100](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L100)

---

### tableOptions \{#tableoptions\}

```ts
readonly tableOptions: InputSignal<Partial<ListTableConstructorOptions> | undefined>;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L108)

## Accessors

### modelI18n \{#modeli18n\}

#### Get Signature

```ts
get modelI18n(): ModelI18n;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:142](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L142)

##### Returns

[`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)

---

### t \{#t\}

#### Get Signature

```ts
get t(): (key, params?) => string;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:139](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L139)

##### Returns

(`key`, `params?`) => `string`

---

### tableInstance \{#tableinstance\}

#### Get Signature

```ts
get tableInstance(): ListTableAll | null;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:135](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L135)

当前 VTable 表格实例；未初始化时为 `null`。

##### Returns

`ListTableAll` \| `null`

当前 VTable 表格实例；未初始化时为 `null`。

#### Implementation of

[`EntityTableHandle`](/api/rxio-model-angular/interfaces/EntityTableHandle.md).[`tableInstance`](/api/rxio-model-angular/interfaces/EntityTableHandle.md#tableinstance)

## Methods

### changeCellValue() \{#changecellvalue\}

```ts
changeCellValue(
   col,
   row,
   value
): void;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:211](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L211)

从业务层回滚单元格值（校验失败时恢复原值）。
避免外部直接访问 tableInstance。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `col`     | `number`  |
| `row`     | `number`  |
| `value`   | `unknown` |

#### Returns

`void`

#### Implementation of

[`EntityTableHandle`](/api/rxio-model-angular/interfaces/EntityTableHandle.md).[`changeCellValue`](/api/rxio-model-angular/interfaces/EntityTableHandle.md#changecellvalue)

---

### ngOnDestroy() \{#ngondestroy\}

```ts
ngOnDestroy(): void;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:228](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L228)

A callback method that performs custom clean-up, invoked immediately
before a directive, pipe, or service instance is destroyed.

#### Returns

`void`

#### Implementation of

`OnDestroy.ngOnDestroy`

---

### redrawTheme() \{#redrawtheme\}

```ts
redrawTheme(): void;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:215](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L215)

用当前暗色模式与 CSS 变量重绘主题。

#### Returns

`void`

#### Implementation of

[`EntityTableHandle`](/api/rxio-model-angular/interfaces/EntityTableHandle.md).[`redrawTheme`](/api/rxio-model-angular/interfaces/EntityTableHandle.md#redrawtheme)

---

### restoreRecords() \{#restorerecords\}

```ts
restoreRecords(): void;
```

Defined in: [rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts:222](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-table/entity-table/entity-table.component.ts#L222)

把行恢复成最近一次交给表格的顺序（拖放被拒或落库失败时调用）。

#### Returns

`void`

#### Implementation of

[`EntityTableHandle`](/api/rxio-model-angular/interfaces/EntityTableHandle.md).[`restoreRecords`](/api/rxio-model-angular/interfaces/EntityTableHandle.md#restorerecords)
