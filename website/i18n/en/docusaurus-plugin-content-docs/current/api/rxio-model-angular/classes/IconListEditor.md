# ~~Class: IconListEditor~~

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L26)

支持图标 + 文字的单选列表编辑器

## Deprecated

请改用 `EnumEditor`，传入包含 `icon` / `color` 字段的 `EnumItem` 数组。
`IconListEditor` 将在未来版本移除。

每项包含 lucide SVG 图标和本地化标签。
↑ ↓ 移动焦点，Enter / 点击选中并关闭，Esc 取消。

## Extends

- [`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md)

## Constructors

### Constructor

```ts
new IconListEditor(config): IconListEditor;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L37)

创建图标列表编辑器

#### Parameters

| Parameter       | Type                                                                                          | Description                     |
| --------------- | --------------------------------------------------------------------------------------------- | ------------------------------- |
| `config`        | \{ `values`: [`IconLabeledItem`](/api/rxio-model-angular/interfaces/IconLabeledItem.md)[]; \} | 编辑器配置（values 为条目列表） |
| `config.values` | [`IconLabeledItem`](/api/rxio-model-angular/interfaces/IconLabeledItem.md)[]                  | -                               |

#### Returns

`IconListEditor`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`constructor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#constructor)

## Properties

### ~~container~~ \{#container\}

```ts
protected container: HTMLElement | null;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:67](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L67)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`container`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#container)

---

### ~~editCol~~ \{#editcol\}

```ts
protected editCol: number;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:71](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L71)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`editCol`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#editcol)

---

### ~~editorType~~ \{#editortype\}

```ts
readonly editorType: "icon-list" = "icon-list";
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L31)

VTable 编辑器类型标识（注册到 VTable 的编辑器名）

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`editorType`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#editortype)

---

### ~~editRow~~ \{#editrow\}

```ts
protected editRow: number;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L72)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`editRow`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#editrow)

---

### ~~messages~~ \{#messages\}

```ts
protected readonly messages: ModelEditorI18n;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:66](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L66)

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`messages`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#messages)

---

### ~~table~~ \{#table\}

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

### ~~focusedIndex~~ \{#focusedindex\}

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

### ~~initialFocusIndex~~ \{#initialfocusindex\}

#### Get Signature

```ts
get protected initialFocusIndex(): number;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L28)

##### Returns

`number`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`initialFocusIndex`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#initialfocusindex)

---

### ~~itemCount~~ \{#itemcount\}

#### Get Signature

```ts
get protected itemCount(): number;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L29)

##### Returns

`number`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`itemCount`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#itemcount)

## Methods

### ~~adjustPosition()~~ \{#adjustposition\}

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

### ~~buildRows()~~ \{#buildrows\}

```ts
protected buildRows(panel): void;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L45)

#### Parameters

| Parameter | Type             |
| --------- | ---------------- |
| `panel`   | `HTMLDivElement` |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`buildRows`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#buildrows)

---

### ~~close()~~ \{#close\}

```ts
protected close(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:96](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L96)

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`close`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#close)

---

### ~~getValue()~~ \{#getvalue\}

```ts
getValue(): string;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L43)

返回当前选中的条目值

#### Returns

`string`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`getValue`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#getvalue)

---

### ~~isEditorElement()~~ \{#iseditorelement\}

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

### ~~onDeleteKey()~~ \{#ondeletekey\}

```ts
protected onDeleteKey(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L44)

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onDeleteKey`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#ondeletekey)

---

### ~~onEnd()~~ \{#onend\}

```ts
onEnd(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:83](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L83)

关闭浮层：移除面板并注销全局鼠标/键盘监听

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onEnd`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#onend)

---

### ~~onFocusChange()~~ \{#onfocuschange\}

```ts
protected onFocusChange(idx, prev): void;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L47)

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

### ~~onRowClick()~~ \{#onrowclick\}

```ts
protected onRowClick(idx): void;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L46)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onRowClick`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#onrowclick)

---

### ~~onStart()~~ \{#onstart\}

```ts
onStart(ctx): void;
```

Defined in: [rxio-model/dist/entity-table/editors/icon-list-editor.d.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/icon-list-editor.d.ts#L41)

初始化编辑：解析当前值；不在候选列表中时回退到单元格原始值

#### Parameters

| Parameter | Type                                 |
| --------- | ------------------------------------ |
| `ctx`     | `EditContext`&lt;`string`, `any`&gt; |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`onStart`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#onstart)

---

### ~~refocusTable()~~ \{#refocustable\}

```ts
protected refocusTable(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/global-overlay-editor.d.ts#L97)

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md).[`refocusTable`](/api/rxio-model-angular/classes/GlobalOverlayEditor.md#refocustable)

---

### ~~rowAt()~~ \{#rowat\}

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

### ~~setFocused()~~ \{#setfocused\}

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
