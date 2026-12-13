# BomLineEditor

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L72)

经共享领域命令保存合法发生项的原生表单（对齐 React `BomLineEditor`、Vue `BomLineEditor`）。

## Remarks

生效期按 UTC 填写与显示（`datetime-local` 不带时区），说明经 `aria-describedby` 关联到日期字段；
保存失败与共享字段校验失败原样展示，切换发生项时重置表单。

## Constructors

### Constructor

```ts
new BomLineEditor(): BomLineEditor;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L89)

#### Returns

`BomLineEditor`

## Properties

### commands \{#commands\}

```ts
readonly commands: InputSignal<BomViewCommands>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:79](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L79)

共享控制器命令，原样透传。

---

### disabled \{#disabled\}

```ts
readonly disabled: Signal<boolean>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:85](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L85)

---

### editor \{#editor\}

```ts
readonly editor: Signal<BomLineEditorState>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:81](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L81)

---

### error \{#error\}

```ts
readonly error: Signal<unknown>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:86](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L86)

---

### errorText \{#errortext\}

```ts
readonly errorText: (error) => string = bomErrorText;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:87](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L87)

原样呈现领域错误消息及结构化信息，不在框架层重建业务错误。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

#### Returns

`string`

---

### fields \{#fields\}

```ts
readonly fields: WritableSignal<BomEditorFields>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:83](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L83)

---

### formError \{#formerror\}

```ts
readonly formError: WritableSignal<unknown>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:84](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L84)

---

### inputs \{#inputs\}

```ts
readonly inputs: readonly object[];
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L80)

---

### state \{#state\}

```ts
readonly state: InputSignal<BomViewState>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L77)

共享控制器发布的视图状态（`useBomView` 的 `state()`）。

---

### utcHintId \{#utchintid\}

```ts
protected readonly utcHintId: string;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L75)

---

### value \{#value\}

```ts
readonly value: Signal<
  | BomLineEditorValue
  | null>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:82](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L82)

## Methods

### save() \{#save\}

```ts
save(event): Promise<void>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:102](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L102)

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `event`   | `Event` |

#### Returns

`Promise`&lt;`void`&gt;

---

### update() \{#update\}

```ts
update(field, event): void;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-line-editor.ts:97](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-line-editor.ts#L97)

#### Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `field`   | keyof [`BomEditorFields`](/api/rx-plugin-bom/interfaces/BomEditorFields.md) |
| `event`   | `Event`                                                                     |

#### Returns

`void`
