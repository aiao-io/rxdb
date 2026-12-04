# EnumEditor

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:29](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L29)

枚举下拉选择编辑器

从列定义的 `menuList` 动态读取可选项，支持键盘导航。

- ↑ ↓：移动选中项
- Enter / 点击：确认选中并关闭
- Delete / Backspace：清空值并关闭
- Escape：取消，恢复原始值

未来可扩展 icon、i18n 等字段通过 menuList 传入。

## Extends

- [`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md)

## Constructors

### Constructor

```ts
new EnumEditor(presetItems?): EnumEditor;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:40](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L40)

创建枚举编辑器

#### Parameters

| Parameter      | Type                                                         | Description                                         |
| -------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| `presetItems?` | [`EnumItem`](/api/rx-model-angular/interfaces/EnumItem.md)[] | 预设选项；不传时在 onStart 中从列定义 menuList 读取 |

#### Returns

`EnumEditor`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`constructor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#constructor)

## Properties

### container \{#container\}

```ts
protected container: HTMLElement | null;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:67](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L67)

#### Inherited from

[`IconListEditor`](/api/rx-model-angular/classes/IconListEditor.md).[`container`](/api/rx-model-angular/classes/IconListEditor.md#container)

---

### editCol \{#editcol\}

```ts
protected editCol: number;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:71](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L71)

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`editCol`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#editcol)

---

### editorType \{#editortype\}

```ts
readonly editorType: "enum-editor" = "enum-editor";
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:34](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L34)

VTable 编辑器类型标识（注册到 VTable 的编辑器名）

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`editorType`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#editortype)

---

### editRow \{#editrow\}

```ts
protected editRow: number;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:72](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L72)

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`editRow`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#editrow)

---

### messages \{#messages\}

```ts
protected readonly messages: ModelEditorI18n;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:66](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L66)

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`messages`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#messages)

---

### table \{#table\}

```ts
protected table:
  | {
  getCellOriginValue(col, row): unknown;
}
  | null;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:68](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L68)

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`table`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#table)

## Accessors

### focusedIndex \{#focusedindex\}

#### Get Signature

```ts
get protected focusedIndex(): number;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:75](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L75)

##### Returns

`number`

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`focusedIndex`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#focusedindex)

---

### initialFocusIndex \{#initialfocusindex\}

#### Get Signature

```ts
get protected initialFocusIndex(): number;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:31](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L31)

##### Returns

`number`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`initialFocusIndex`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#initialfocusindex)

---

### itemCount \{#itemcount\}

#### Get Signature

```ts
get protected itemCount(): number;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:32](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L32)

##### Returns

`number`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`itemCount`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#itemcount)

## Methods

### adjustPosition() \{#adjustposition\}

```ts
adjustPosition(rect): void;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:89](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L89)

根据新的单元格矩形重新定位浮层面板

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `rect`    | `RectProps` |

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`adjustPosition`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#adjustposition)

---

### buildRows() \{#buildrows\}

```ts
protected buildRows(panel): void;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:46](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L46)

#### Parameters

| Parameter | Type             |
| --------- | ---------------- |
| `panel`   | `HTMLDivElement` |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`buildRows`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#buildrows)

---

### close() \{#close\}

```ts
protected close(): void;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:96](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L96)

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`close`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#close)

---

### getValue() \{#getvalue\}

```ts
getValue(): string;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:44](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L44)

返回当前选中的枚举值

#### Returns

`string`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`getValue`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#getvalue)

---

### isEditorElement() \{#iseditorelement\}

```ts
isEditorElement(target): boolean;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:87](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L87)

判断目标元素是否属于浮层面板

#### Parameters

| Parameter | Type          |
| --------- | ------------- |
| `target`  | `HTMLElement` |

#### Returns

`boolean`

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`isEditorElement`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#iseditorelement)

---

### onDeleteKey() \{#ondeletekey\}

```ts
protected onDeleteKey(): void;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:45](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L45)

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`onDeleteKey`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#ondeletekey)

---

### onEnd() \{#onend\}

```ts
onEnd(): void;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:83](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L83)

关闭浮层：移除面板并注销全局鼠标/键盘监听

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`onEnd`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#onend)

---

### onFocusChange() \{#onfocuschange\}

```ts
protected onFocusChange(idx, prev): void;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:48](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L48)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |
| `prev`    | `number` |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`onFocusChange`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#onfocuschange)

---

### onRowClick() \{#onrowclick\}

```ts
protected onRowClick(idx): void;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:47](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L47)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`onRowClick`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#onrowclick)

---

### onStart() \{#onstart\}

```ts
onStart(ctx): void;
```

Defined in: [rx-model/dist/entity-table/editors/enum-editor.d.ts:42](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/enum-editor.d.ts#L42)

初始化编辑：解析原始值并加载可选项（预设选项优先，其次列定义 menuList）

#### Parameters

| Parameter | Type                                 |
| --------- | ------------------------------------ |
| `ctx`     | `EditContext`&lt;`string`, `any`&gt; |

#### Returns

`void`

#### Overrides

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`onStart`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#onstart)

---

### refocusTable() \{#refocustable\}

```ts
protected refocusTable(): void;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:97](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L97)

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`refocusTable`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#refocustable)

---

### rowAt() \{#rowat\}

```ts
protected rowAt(idx): HTMLElement | null;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:93](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L93)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |

#### Returns

`HTMLElement` \| `null`

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`rowAt`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#rowat)

---

### setFocused() \{#setfocused\}

```ts
protected setFocused(idx): void;
```

Defined in: [rx-model/dist/entity-table/editors/global-overlay-editor.d.ts:94](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/editors/global-overlay-editor.d.ts#L94)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `idx`     | `number` |

#### Returns

`void`

#### Inherited from

[`GlobalOverlayEditor`](/api/rx-model-angular/classes/GlobalOverlayEditor.md).[`setFocused`](/api/rx-model-angular/classes/GlobalOverlayEditor.md#setfocused)
