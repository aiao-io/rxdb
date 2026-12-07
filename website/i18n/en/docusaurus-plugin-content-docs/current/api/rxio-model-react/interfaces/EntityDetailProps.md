# EntityDetailProps

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:117](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L117)

[EntityDetail](/api/rxio-model-react/functions/EntityDetail.md) 的 props（对话框数据 + 路由输入 + 事件回调）。

## Extends

- `Partial`&lt;[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md)&gt;

## Properties

### creationChain? \{#creationchain\}

```ts
creationChain?: string[];
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:113](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L113)

创建链路中的实体类型（namespace:name），用于阻断循环创建

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`creationChain`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#creationchain)

---

### delegateSave? \{#delegatesave\}

```ts
delegateSave?: boolean;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:111](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L111)

委托保存：不创建草稿实体，仅 emit formSubmitted 让调用方处理

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`delegateSave`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#delegatesave)

---

### editChain? \{#editchain\}

```ts
editChain?: string[];
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:105](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L105)

已打开详情对话框的记录 id 栈（含当前记录），关系 tab 列表据此阻断无限套娃

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`editChain`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#editchain)

---

### entityId? \{#entityid\}

```ts
entityId?: string;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L103)

编辑模式：按 id 从 Repository 加载实体实例；缺省时表单数据为纯透传

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`entityId`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#entityid)

---

### fixedFormData? \{#fixedformdata\}

```ts
fixedFormData?: EntityFormData;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:109](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L109)

预填充的外键数据（不可编辑），用于级联新增场景

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`fixedFormData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#fixedformdata)

---

### formData? \{#formdata\}

```ts
formData?: EntityFormData;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:100](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L100)

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`formData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#formdata)

---

### formFields? \{#formfields\}

```ts
formFields?: FormFieldConfig[];
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:99](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L99)

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`formFields`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#formfields)

---

### formMode? \{#formmode\}

```ts
formMode?: FormMode;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L101)

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`formMode`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#formmode)

---

### metadata? \{#metadata\}

```ts
metadata?: Readonly<EntityMetadataType>;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:98](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L98)

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`metadata`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#metadata)

---

### name? \{#name\}

```ts
name?: string;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:121](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L121)

实体名（路由输入通道）。

---

### namespace? \{#namespace\}

```ts
namespace?: string;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:119](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L119)

实体命名空间（路由输入通道；与 metadata 二选一）。

---

### onFieldChanged? \{#onfieldchanged\}

```ts
onFieldChanged?: (event) => void;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:127](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L127)

字段变更。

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

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:125](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L125)

表单取消。

#### Returns

`void`

---

### onFormSubmitted? \{#onformsubmitted\}

```ts
onFormSubmitted?: (data) => void;
```

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L123)

表单提交。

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

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:129](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L129)

校验失败。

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

Defined in: [rxio-model-react/src/entity-detail/entity-detail.tsx:107](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/entity-detail/entity-detail.tsx#L107)

关系字段下拉的候选来源；候选变化时传入新的 provider 才会重算（见 `EntityForm` 同名 prop）

#### Inherited from

[`EntityDetailDialogData`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md).[`relatedEntityProvider`](/api/rxio-model-react/interfaces/EntityDetailDialogData.md#relatedentityprovider)
