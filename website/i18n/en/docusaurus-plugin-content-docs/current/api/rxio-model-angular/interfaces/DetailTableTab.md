# DetailTableTab

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L27)

表格标签配置（展示关联实体的关系数据）

## Extends

- [`DetailTabBase`](/api/rxio-model-angular/interfaces/DetailTabBase.md)

## Properties

### foreignKeyField? \{#foreignkeyfield\}

```ts
foreignKeyField?: string;
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L39)

ONE_TO_MANY: 关联实体中指向当前实体的外键字段，如 'ownerId'

---

### key \{#key\}

```ts
key: string;
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L11)

标签唯一标识

#### Inherited from

[`DetailTabBase`](/api/rxio-model-angular/interfaces/DetailTabBase.md).[`key`](/api/rxio-model-angular/interfaces/DetailTabBase.md#key)

---

### label \{#label\}

```ts
label: string;
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L13)

标签显示名称

#### Inherited from

[`DetailTabBase`](/api/rxio-model-angular/interfaces/DetailTabBase.md).[`label`](/api/rxio-model-angular/interfaces/DetailTabBase.md#label)

---

### mappedProperty? \{#mappedproperty\}

```ts
mappedProperty?: string;
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L41)

MANY_TO_MANY: 关联实体中指向当前实体的关系属性名，如 'orderItems'

---

### relatedEntityName \{#relatedentityname\}

```ts
relatedEntityName: string;
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L33)

关联实体名

---

### relatedNamespace \{#relatednamespace\}

```ts
relatedNamespace: string;
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L35)

关联实体命名空间

---

### relationKind \{#relationkind\}

```ts
relationKind: RelationKind;
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:37](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L37)

关系类型

---

### relationName \{#relationname\}

```ts
relationName: string;
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L31)

关系名

---

### type \{#type\}

```ts
type: 'table';
```

Defined in: [rxio-model/dist/entity-detail/interfaces.d.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-detail/interfaces.d.ts#L29)

标签类型：表格

#### Overrides

[`DetailTabBase`](/api/rxio-model-angular/interfaces/DetailTabBase.md).[`type`](/api/rxio-model-angular/interfaces/DetailTabBase.md#type)
