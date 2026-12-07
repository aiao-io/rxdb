# DateEditor

Defined in: [rxio-model/src/entity-table/editors/date-editor.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/date-editor.ts#L15)

日期时间选择编辑器

直接覆盖单元格显示原生 datetime-local 输入框。

- Enter / Tab：确认
- Escape：取消（恢复原始值）
- 点击外部：确认并关闭
- 「清除」按钮：将值设为 null

## Implements

- `IEditor`&lt;`unknown`&gt;

## Constructors

### Constructor

```ts
new DateEditor(): DateEditor;
```

#### Returns

`DateEditor`

## Properties

### editorType \{#editortype\}

```ts
readonly editorType: "date-editor" = 'date-editor';
```

Defined in: [rxio-model/src/entity-table/editors/date-editor.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/date-editor.ts#L24)

VTable 编辑器类型标识（注册到 VTable 的编辑器名）

## Methods

### getValue() \{#getvalue\}

```ts
getValue(): Date | null;
```

Defined in: [rxio-model/src/entity-table/editors/date-editor.ts:132](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/date-editor.ts#L132)

返回当前选择的日期值

#### Returns

`Date` \| `null`

#### Implementation of

`IEditor.getValue`

---

### isEditorElement() \{#iseditorelement\}

```ts
isEditorElement(el): boolean;
```

Defined in: [rxio-model/src/entity-table/editors/date-editor.ts:143](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/date-editor.ts#L143)

判断目标元素是否属于编辑器浮层

#### Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `el`      | `HTMLElement` \| `EventTarget` |

#### Returns

`boolean`

#### Implementation of

`IEditor.isEditorElement`

---

### onEnd() \{#onend\}

```ts
onEnd(): void;
```

Defined in: [rxio-model/src/entity-table/editors/date-editor.ts:137](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/date-editor.ts#L137)

结束编辑：清理浮层面板与事件监听

#### Returns

`void`

#### Implementation of

`IEditor.onEnd`

---

### onStart() \{#onstart\}

```ts
onStart(ctx): void;
```

Defined in: [rxio-model/src/entity-table/editors/date-editor.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/date-editor.ts#L27)

打开编辑器：构建浮层面板并初始化原生 datetime-local 输入

#### Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `ctx`     | `EditContext`&lt;`unknown`&gt; |

#### Returns

`void`

#### Implementation of

`IEditor.onStart`
