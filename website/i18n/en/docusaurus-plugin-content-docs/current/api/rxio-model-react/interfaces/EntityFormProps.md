# EntityFormProps

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L27)

[EntityForm](/api/rxio-model-react/functions/EntityForm.md) 的 props。

## Properties

### data \{#data\}

```ts
data: EntityFormData;
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L31)

表单数据（字段名 → 值）。

---

### fields \{#fields\}

```ts
fields: FormFieldConfig[];
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L29)

表单字段配置。

---

### mode? \{#mode\}

```ts
mode?: FormMode;
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L33)

表单模式（view / edit / create），缺省 `view`。

---

### onFieldChanged? \{#onfieldchanged\}

```ts
onFieldChanged?: (event) => void;
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L44)

字段值变更。

#### Parameters

| Parameter | Type                                                                               |
| --------- | ---------------------------------------------------------------------------------- |
| `event`   | [`FormFieldChangeEvent`](/api/rxio-model-react/interfaces/FormFieldChangeEvent.md) |

#### Returns

`void`

---

### onFormCancelled? \{#onformcancelled\}

```ts
onFormCancelled?: () => void;
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:48](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L48)

取消（本地数据重置为最近一次输入）。

#### Returns

`void`

---

### onFormSubmitted? \{#onformsubmitted\}

```ts
onFormSubmitted?: (data) => void;
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L46)

校验通过后的提交。

#### Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `data`    | [`EntityFormData`](/api/rxio-model-react/interfaces/EntityFormData.md) |

#### Returns

`void`

---

### onValidationErrors? \{#onvalidationerrors\}

```ts
onValidationErrors?: (result) => void;
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L50)

校验失败（解析失败或提交校验失败）。

#### Parameters

| Parameter | Type                                                                               |
| --------- | ---------------------------------------------------------------------------------- |
| `result`  | [`FormValidationResult`](/api/rxio-model-react/interfaces/FormValidationResult.md) |

#### Returns

`void`

---

### relatedEntityProvider? \{#relatedentityprovider\}

```ts
relatedEntityProvider?: RelatedEntityProvider;
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L40)

关联实体候选提供者（关系字段下拉数据源）。

#### Remarks

候选按 provider 实例缓存：候选数据变化时传入一个新的 provider 才会重算下拉
（`EntityList` 随关联列表资源的每次发射换新）。

---

### showActions? \{#showactions\}

```ts
showActions?: boolean;
```

Defined in: [rxio-model-react/src/entity-form/entity-form.tsx:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-form/entity-form.tsx#L42)

是否渲染保存 / 取消按钮，缺省 `true`。
