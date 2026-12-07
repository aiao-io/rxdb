# SafeListEditor

Defined in: [rxio-model/dist/entity-table/editors/safe-list-editor.d.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/safe-list-editor.d.ts#L7)

Workaround for VTable `ListEditor` bug:
`onEnd` throws TypeError when `element.parentNode` is null
during keyboard-triggered cell navigation.

## Extends

- `ListEditor`

## Constructors

### Constructor

```ts
new SafeListEditor(editorConfig): SafeListEditor;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L12)

#### Parameters

| Parameter      | Type               |
| -------------- | ------------------ |
| `editorConfig` | `ListEditorConfig` |

#### Returns

`SafeListEditor`

#### Inherited from

`ListEditor.constructor`

## Properties

### container? \{#container\}

```ts
container?: HTMLElement;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L9)

#### Inherited from

`ListEditor.container`

---

### editorConfig? \{#editorconfig\}

```ts
editorConfig?: ListEditorConfig;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L8)

#### Inherited from

`ListEditor.editorConfig`

---

### editorType \{#editortype\}

```ts
editorType: string;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:6](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L6)

#### Inherited from

`ListEditor.editorType`

---

### element? \{#element\}

```ts
element?: HTMLSelectElement;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L10)

#### Inherited from

`ListEditor.element`

---

### input? \{#input\}

```ts
input?: HTMLInputElement;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L7)

#### Inherited from

`ListEditor.input`

---

### successCallback? \{#successcallback\}

```ts
successCallback?: () => void;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L11)

#### Returns

`void`

#### Inherited from

`ListEditor.successCallback`

## Methods

### \_bindSelectChangeEvent() \{#_bindselectchangeevent\}

```ts
_bindSelectChangeEvent(): void;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L14)

#### Returns

`void`

#### Inherited from

`ListEditor._bindSelectChangeEvent`

---

### adjustPosition() \{#adjustposition\}

```ts
adjustPosition(rect): void;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:18](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L18)

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `rect`    | `RectProps` |

#### Returns

`void`

#### Inherited from

`ListEditor.adjustPosition`

---

### createElement() \{#createelement\}

```ts
createElement(value): void;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L13)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

#### Returns

`void`

#### Inherited from

`ListEditor.createElement`

---

### endEditing() \{#endediting\}

```ts
endEditing(): void;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L19)

#### Returns

`void`

#### Inherited from

`ListEditor.endEditing`

---

### getValue() \{#getvalue\}

```ts
getValue(): string;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L16)

#### Returns

`string`

#### Inherited from

`ListEditor.getValue`

---

### isEditorElement() \{#iseditorelement\}

```ts
isEditorElement(target): boolean;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L21)

#### Parameters

| Parameter | Type          |
| --------- | ------------- |
| `target`  | `HTMLElement` |

#### Returns

`boolean`

#### Inherited from

`ListEditor.isEditorElement`

---

### onEnd() \{#onend\}

```ts
onEnd(): void;
```

Defined in: [rxio-model/dist/entity-table/editors/safe-list-editor.d.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/editors/safe-list-editor.d.ts#L9)

调用父类 onEnd，吞掉键盘导航场景下 parentNode 为 null 引发的 TypeError

#### Returns

`void`

#### Overrides

`ListEditor.onEnd`

---

### onStart() \{#onstart\}

```ts
onStart(__namedParameters): void;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L17)

#### Parameters

| Parameter           | Type          |
| ------------------- | ------------- |
| `__namedParameters` | `EditContext` |

#### Returns

`void`

#### Inherited from

`ListEditor.onStart`

---

### setValue() \{#setvalue\}

```ts
setValue(value): void;
```

Defined in: [node\_modules/.pnpm/@visactor+vtable-editors@1.26.9/node\_modules/@visactor/vtable-editors/cjs/list-editor.d.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/node_modules/.pnpm/@visactor+vtable-editors@1.26.9/node_modules/@visactor/vtable-editors/cjs/list-editor.d.ts#L15)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

#### Returns

`void`

#### Inherited from

`ListEditor.setValue`
