# MultiSelectEditor

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L20)

VTable 自定义多选编辑器

弹出浮层显示 checkbox 列表，支持 toggle 多选；禁用的选项不可勾选。
结束编辑时以选中 id 列表（逗号分隔）写回单元格，并通过 onCommit 回调给出 id 数组。
未显式传入初始选中时，从单元格 origin 值读取。

## Extends

- [`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md)

## Constructors

### Constructor

```ts
new MultiSelectEditor(
   options,
   selectedIds?,
   onCommit?
): MultiSelectEditor;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L33)

创建多选编辑器

#### Parameters

| Parameter      | Type                                                                             | Description                                                         |
| -------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `options`      | [`MultiSelectOption`](/api/rxio-model-angular/interfaces/MultiSelectOption.md)[] | 全部可选项                                                          |
| `selectedIds?` | `string`[] \| `null`                                                             | 初始选中的选项 ID；不传（null / undefined）时从单元格 origin 值读取 |
| `onCommit?`    | (`ids`) => `void`                                                                | 结束编辑时的提交回调，收到当前选中的 ID 列表                        |

#### Returns

`MultiSelectEditor`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`constructor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#constructor)

## Properties

### container \{#container\}

```ts
protected container: HTMLElement | null;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:67](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L67)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`container`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#container)

---

### editCol \{#editcol\}

```ts
protected editCol: number;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:71](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L71)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`editCol`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#editcol)

---

### editorType \{#editortype\}

```ts
readonly editorType: "multiselect-editor" = "multiselect-editor";
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L25)

VTable 编辑器类型标识（注册到 VTable 的编辑器名）

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`editorType`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#editortype)

---

### editRow \{#editrow\}

```ts
protected editRow: number;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L72)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`editRow`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#editrow)

---

### messages \{#messages\}

```ts
protected readonly messages: ModelEditorI18n;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:66](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L66)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`messages`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#messages)

---

### table \{#table\}

```ts
protected table:
  | {
  getCellOriginValue(col, row): unknown;
}
  | null;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:68](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L68)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`table`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#table)

## Accessors

### focusedIndex \{#focusedindex\}

#### Get Signature

```ts
get protected focusedIndex(): number;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:75](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L75)

##### Returns

`number`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`focusedIndex`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#focusedindex)

---

### initialFocusIndex \{#initialfocusindex\}

#### Get Signature

```ts
get protected initialFocusIndex(): number;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:22](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L22)

##### Returns

`number`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`initialFocusIndex`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#initialfocusindex)

---

### itemCount \{#itemcount\}

#### Get Signature

```ts
get protected itemCount(): number;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L23)

##### Returns

`number`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`itemCount`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#itemcount)

## Methods

### adjustPosition() \{#adjustposition\}

```ts
adjustPosition(rect): void;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:89](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L89)

根据新的单元格矩形重新定位浮层面板

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `rect`    | `RectProps` |

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`adjustPosition`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#adjustposition)

---

### buildRows() \{#buildrows\}

```ts
protected buildRows(panel): void;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L40)

#### Parameters

| Parameter | Type             |
| --------- | ---------------- |
| `panel`   | `HTMLDivElement` |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`buildRows`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#buildrows)

---

### close() \{#close\}

```ts
protected close(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:96](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L96)

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`close`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#close)

---

### getValue() \{#getvalue\}

```ts
getValue(): string;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L39)

返回当前选中选项的 id，以逗号加空格拼接（存储值口径，非显示名）

#### Returns

`string`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`getValue`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#getvalue)

---

### isEditorElement() \{#iseditorelement\}

```ts
isEditorElement(target): boolean;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:87](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L87)

判断目标元素是否属于浮层面板

#### Parameters

| Parameter | Type          |
| --------- | ------------- |
| `target`  | `HTMLElement` |

#### Returns

`boolean`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`isEditorElement`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#iseditorelement)

---

### onDeleteKey() \{#ondeletekey\}

```ts
protected onDeleteKey(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L95)

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onDeleteKey`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#ondeletekey)

---

### onEnd() \{#onend\}

```ts
onEnd(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L37)

结束编辑时以当前选中的 ID 列表触发提交回调

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onEnd`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#onend)

---

### onFocusChange() \{#onfocuschange\}

```ts
protected onFocusChange(idx, prev): void;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L42)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |
| `prev`    | `number` |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onFocusChange`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#onfocuschange)

---

### onRowClick() \{#onrowclick\}

```ts
protected onRowClick(idx): void;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L41)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onRowClick`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#onrowclick)

---

### onStart() \{#onstart\}

```ts
onStart(ctx): void;
```

Defined in: [rxio-model/dist/entity-table/editors/multiselect-editor.d.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/multiselect-editor.d.ts#L35)

打开浮层：无显式初始选中时从单元格 origin 值解析已选 id

#### Parameters

| Parameter | Type                                 |
| --------- | ------------------------------------ |
| `ctx`     | `EditContext`&lt;`string`, `any`&gt; |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onStart`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#onstart)

---

### refocusTable() \{#refocustable\}

```ts
protected refocusTable(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L97)

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`refocusTable`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#refocustable)

---

### rowAt() \{#rowat\}

```ts
protected rowAt(idx): HTMLElement | null;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:93](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L93)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |

#### Returns

`HTMLElement` \| `null`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`rowAt`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#rowat)

---

### setFocused() \{#setfocused\}

```ts
protected setFocused(idx): void;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:94](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L94)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`setFocused`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#setfocused)
