# EntityForeignKeyMetadataOptions

Defined in: [rxio/src/entity/property-types.interface.ts:576](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L576)

实体级外键约束。

## Remarks

关系元数据负责单列外键；跨列业务不变量用本配置声明。`properties` 与
`mappedProperties` 按位置一一对应，引用端必须有匹配的唯一索引。

## Extends

- [`ICascadeOptions`](/api/rxio/interfaces/ICascadeOptions.md)

## Properties

### mappedEntity \{#mappedentity\}

```ts
mappedEntity: Capitalize<string>;
```

Defined in: [rxio/src/entity/property-types.interface.ts:582](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L582)

被引用实体。

---

### mappedNamespace? \{#mappednamespace\}

```ts
mappedNamespace?: Lowercase<string>;
```

Defined in: [rxio/src/entity/property-types.interface.ts:584](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L584)

被引用实体命名空间，默认继承当前实体命名空间。

---

### mappedProperties \{#mappedproperties\}

```ts
mappedProperties: [string, ...string[]];
```

Defined in: [rxio/src/entity/property-types.interface.ts:586](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L586)

被引用实体的属性或关系 ID 字段。

---

### name \{#name\}

```ts
name: Uncapitalize<string>;
```

Defined in: [rxio/src/entity/property-types.interface.ts:578](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L578)

约束名。

---

### onDelete? \{#ondelete\}

```ts
onDelete?:
  | "NO ACTION"
  | "RESTRICT"
  | "CASCADE"
  | "SET NULL"
  | "SET DEFAULT"
  | OnDeleteAction;
```

Defined in: [rxio/src/entity/relation-types.interface.ts:182](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/relation-types.interface.ts#L182)

删除时的级联行为
定义删除父表记录时如何处理子表的外键

#### Example

```typescript
// 删除用户时级联删除订单
onDelete: OnDeleteAction.CASCADE;

// 删除分类时将产品的分类ID设为NULL
onDelete: OnDeleteAction.SET_NULL;

// 如果有订单则不允许删除用户
onDelete: OnDeleteAction.RESTRICT;
```

#### Default

```ts
根据关系类型自动推断;
```

#### Inherited from

[`ICascadeOptions`](/api/rxio/interfaces/ICascadeOptions.md).[`onDelete`](/api/rxio/interfaces/ICascadeOptions.md#ondelete)

---

### onUpdate? \{#onupdate\}

```ts
onUpdate?:
  | "NO ACTION"
  | "RESTRICT"
  | "CASCADE"
  | "SET NULL"
  | "SET DEFAULT"
  | OnUpdateAction;
```

Defined in: [rxio/src/entity/relation-types.interface.ts:205](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/relation-types.interface.ts#L205)

更新时的级联行为
定义更新父表主键时如何处理子表的外键

#### Example

```typescript
// 更新用户ID时级联更新订单的user_id
onUpdate: OnUpdateAction.CASCADE;

// 不允许更新主键（推荐）
onUpdate: OnUpdateAction.RESTRICT;
```

#### Default

```ts
OnUpdateAction.RESTRICT（推荐不更新主键）
```

#### Inherited from

[`ICascadeOptions`](/api/rxio/interfaces/ICascadeOptions.md).[`onUpdate`](/api/rxio/interfaces/ICascadeOptions.md#onupdate)

---

### properties \{#properties\}

```ts
properties: [string, ...string[]];
```

Defined in: [rxio/src/entity/property-types.interface.ts:580](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L580)

当前实体的属性或关系 ID 字段。
