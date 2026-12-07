# EntityFormComponent

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:259](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L259)

元数据驱动表单组件：按字段类型渲染对应输入控件，支持 create / edit / view 三模式；
解析、格式化与校验全部委托 @aiao/rxio-model。

## Constructors

### Constructor

```ts
new EntityFormComponent(): EntityFormComponent;
```

#### Returns

`EntityFormComponent`

## Properties

### data \{#data\}

```ts
readonly data: InputSignal<EntityFormData>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:264](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L264)

---

### displayValueMap \{#displayvaluemap\}

```ts
readonly displayValueMap: Signal<Map<string, string>>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:309](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L309)

---

### editableFields \{#editablefields\}

```ts
readonly editableFields: Signal<FormFieldConfig[]>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:290](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L290)

---

### fieldChanged \{#fieldchanged\}

```ts
readonly fieldChanged: OutputEmitterRef<FormFieldChangeEvent>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:269](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L269)

---

### fields \{#fields\}

```ts
readonly fields: InputSignal<FormFieldConfig[]>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:263](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L263)

---

### formBinding \{#formbinding\}

```ts
readonly formBinding: InjectEntityFormReturn;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:275](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L275)

输入 signal 在组件实例化后才可读取，因此先建立空控制器，再由 effect 同步真实输入。

---

### formCancelled \{#formcancelled\}

```ts
readonly formCancelled: OutputEmitterRef<void>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:271](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L271)

---

### formData \{#formdata\}

```ts
readonly formData: Signal<EntityFormData>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:288](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L288)

---

### formInputSync \{#forminputsync\}

```ts
readonly formInputSync: EffectRef;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:276](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L276)

---

### formSubmitted \{#formsubmitted\}

```ts
readonly formSubmitted: OutputEmitterRef<EntityFormData>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:270](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L270)

---

### initialData \{#initialdata\}

```ts
readonly initialData: Signal<EntityFormData>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:287](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L287)

---

### isReadonly \{#isreadonly\}

```ts
readonly isReadonly: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:294](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L294)

---

### mode \{#mode\}

```ts
readonly mode: InputSignal<FormMode>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:265](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L265)

---

### relatedEntityProvider \{#relatedentityprovider\}

```ts
readonly relatedEntityProvider: InputSignal<
  | RelatedEntityProvider
  | undefined>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:266](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L266)

---

### relatedItemsMap \{#relateditemsmap\}

```ts
readonly relatedItemsMap: Signal<Map<string, RelatedEntityItem[]>>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:296](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L296)

---

### showActions \{#showactions\}

```ts
readonly showActions: InputSignal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:267](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L267)

---

### validationErrors \{#validationerrors\}

```ts
readonly validationErrors: OutputEmitterRef<FormValidationResult>;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:272](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L272)

## Accessors

### t \{#t\}

#### Get Signature

```ts
get t(): (key, params?) => string;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:319](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L319)

##### Returns

(`key`, `params?`) => `string`

## Methods

### binaryToHex() \{#binarytohex\}

```ts
binaryToHex(value): string;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:457](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L457)

字节序列回显为 hex 字符串

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

#### Returns

`string`

---

### colorValue() \{#colorvalue\}

```ts
colorValue(field): string;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:445](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L445)

取色器回显值：非法或空值退回黑色

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`string`

---

### dateInputType() \{#dateinputtype\}

```ts
dateInputType(field): "time" | "date" | "datetime-local";
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:367](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L367)

dateTime format 的显示模式映射到原生输入类型

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`"time"` \| `"date"` \| `"datetime-local"`

---

### datePipeFormat() \{#datepipeformat\}

```ts
datePipeFormat(field): string;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:377](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L377)

dateTime format 的显示模式映射到 DatePipe 格式

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`string`

---

### enumOptionDisabled() \{#enumoptiondisabled\}

```ts
enumOptionDisabled(field, value): boolean;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:426](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L426)

options 中声明 disabled 的值不可选

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |
| `value`   | `string`                                                                   |

#### Returns

`boolean`

---

### enumOptionLabel() \{#enumoptionlabel\}

```ts
enumOptionLabel(field, value): string;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:421](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L421)

enum / 多选值的展示 label（无 options 时退回原值）

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |
| `value`   | `string`                                                                   |

#### Returns

`string`

---

### isFieldReadonly() \{#isfieldreadonly\}

```ts
isFieldReadonly(field): boolean;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:345](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L345)

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`boolean`

---

### isTextareaFormat() \{#istextareaformat\}

```ts
isTextareaFormat(field): boolean;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:361](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L361)

多行文本类 format：渲染 textarea

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`boolean`

---

### isWideField() \{#iswidefield\}

```ts
isWideField(field): boolean;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:350](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L350)

占据两列栅格的字段：json / keyValue / binary / 多行文本类 format / 显式 span

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`boolean`

---

### multiSelected() \{#multiselected\}

```ts
multiSelected(field, value): boolean;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:462](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L462)

复选组的当前选中状态（支持数组与逗号字符串两种存储形态）

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |
| `value`   | `string`                                                                   |

#### Returns

`boolean`

---

### numericBounds() \{#numericbounds\}

```ts
numericBounds(field): object;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:387](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L387)

数字类 format 的值域约束（min / max / step）

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`object`

##### max?

```ts
max?: number;
```

##### min?

```ts
min?: number;
```

##### step?

```ts
step?: number;
```

---

### numericUnitLabel() \{#numericunitlabel\}

```ts
numericUnitLabel(field): string;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:407](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L407)

数字类 format 的单位标注（currency 代码 / 百分号 / 时长单位）

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`string`

---

### onCancel() \{#oncancel\}

```ts
onCancel(): void;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:340](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L340)

#### Returns

`void`

---

### onFieldChange() \{#onfieldchange\}

```ts
onFieldChange(field, rawValue): void;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:323](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L323)

解析失败的输入随即作废：错误只经 validationErrors 报告，提交仍按最近合法值校验（已发布语义）。

#### Parameters

| Parameter  | Type                                                                       |
| ---------- | -------------------------------------------------------------------------- |
| `field`    | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |
| `rawValue` | `unknown`                                                                  |

#### Returns

`void`

---

### onMultiSelectChange() \{#onmultiselectchange\}

```ts
onMultiSelectChange(
   field,
   value,
   checked
): void;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:474](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L474)

复选组切换：合并出新数组后走统一解析链路

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |
| `value`   | `string`                                                                   |
| `checked` | `boolean`                                                                  |

#### Returns

`void`

---

### onSubmit() \{#onsubmit\}

```ts
onSubmit(): void;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:334](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L334)

#### Returns

`void`

---

### textInputType() \{#textinputtype\}

```ts
textInputType(field): string;
```

Defined in: [rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts:431](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-form/rxio-entity-form-angular.ts#L431)

字符串 format 映射到原生输入类型

#### Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) |

#### Returns

`string`
