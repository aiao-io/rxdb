# EntityDetailDialogData

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:45](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L45)

CDK Dialog 传入的数据结构

## Properties

### creationChain? \{#creationchain\}

```ts
creationChain?: string[];
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L60)

创建链路中的实体类型（namespace:name），用于阻断循环创建

---

### delegateSave? \{#delegatesave\}

```ts
delegateSave?: boolean;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L58)

委托保存：不创建草稿实体，仅 emit formSubmitted 让调用方处理

---

### editChain? \{#editchain\}

```ts
editChain?: string[];
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:53](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L53)

已打开详情对话框的记录 id 栈（含当前记录），关系 tab 列表据此阻断无限套娃

---

### entityId? \{#entityid\}

```ts
entityId?: string;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L51)

编辑模式：按 id 从 Repository 加载实体实例；缺省时表单数据为纯透传

---

### fixedFormData? \{#fixedformdata\}

```ts
fixedFormData?: EntityFormData;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L56)

预填充的外键数据（不可编辑），用于级联新增场景

---

### formData \{#formdata\}

```ts
formData: EntityFormData;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:48](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L48)

---

### formFields \{#formfields\}

```ts
formFields: FormFieldConfig[];
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L47)

---

### formMode \{#formmode\}

```ts
formMode: FormMode;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L49)

---

### metadata \{#metadata\}

```ts
metadata: EntityMetadata;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L46)

---

### relatedEntityProvider? \{#relatedentityprovider\}

```ts
relatedEntityProvider?: RelatedEntityProvider;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:54](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L54)
