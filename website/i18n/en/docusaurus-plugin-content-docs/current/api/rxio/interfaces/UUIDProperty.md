# UUIDProperty

Defined in: [rxio/src/entity/property-types.interface.ts:200](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L200)

UUID 属性

## Remarks

实体主键的默认选择：可离线生成，因此新建的行在还没碰到任何后端时就有稳定身份，
这是本地优先写入与后续同步对账的前提（自增整数做不到——两端各自分配会撞号）。

值按字符串持久化，`default` 通常传生成函数而非定值，
否则同一张表的所有新行会共用一个写死的 UUID。

## Extends

- `IEntityObject`
- `ISortable`

## Properties

### check? \{#check\}

```ts
check?: PropertyCheckRule;
```

Defined in: [rxio/src/entity/property-types.interface.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L95)

属性级 CHECK 约束（语法糖）：一条省略 `field` 的 [PropertyCheckRule](/api/rxio/type-aliases/PropertyCheckRule.md)，
编译成以属性名为 `name` 的实体级 CHECK，与实体级 `checks` 同按 `name` 参与继承覆盖。

#### Example

```typescript
properties: [{ name: 'qty', type: PropertyType.integer, check: { operator: '>', value: 0 } }];
```

#### Inherited from

`IEntityObject.check`

---

### columnName? \{#columnname\}

```ts
columnName?: string;
```

Defined in: [rxio/src/entity/property-types.interface.ts:37](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L37)

数据库中的列名称
没有填写就是 name 一样

#### Inherited from

`IEntityObject.columnName`

---

### default? \{#default\}

```ts
default?:
  | `${string}-${string}-${string}-${string}-${string}`
  | (() => `${string}-${string}-${string}-${string}-${string}`);
```

Defined in: [rxio/src/entity/property-types.interface.ts:206](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L206)

---

### displayName? \{#displayname\}

```ts
displayName?: string;
```

Defined in: [rxio/src/entity/property-types.interface.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L43)

显示名称

#### Example

```ts
('用户', '订单项');
```

#### Inherited from

`IEntityObject.displayName`

---

### encrypted? \{#encrypted\}

```ts
encrypted?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:84](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L84)

是否为加密列（透明字段级加密）

由 `@aiao/rxio-adapter-encrypted` 在写入前用 AES-GCM-256 加密、
读取后透明解密。加密列不能同时是：
主键 / 外键 / 唯一 / 可排序 / 索引 / 计算属性 / FTS 列。

#### Default

```ts
false;
```

#### Inherited from

`IEntityObject.encrypted`

---

### name \{#name\}

```ts
name: Uncapitalize<string>;
```

Defined in: [rxio/src/entity/property-types.interface.ts:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L31)

名字
非大写开头的英文单词，只能包含英文单词和下划线

#### Inherited from

`IEntityObject.name`

---

### nullable? \{#nullable\}

```ts
nullable?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L64)

是否可以为 NULL

#### Default

```ts
false;
```

#### Inherited from

`IEntityObject.nullable`

---

### primary? \{#primary\}

```ts
primary?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:204](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L204)

是否为主键

---

### readonly? \{#readonly\}

```ts
readonly?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L58)

是否为只读
如果为 true 那么这个数据只有创建的时候写一次，在更新数据时，这个列的值不会被更新
如果为 false 那么在更新数据时这个列的值会被更新

#### Default

```ts
false;
```

#### Inherited from

`IEntityObject.readonly`

---

### required? \{#required\}

```ts
required?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L73)

是否为必填
用于前端验证
如果为 true 那么在创建数据时这个列必须提供值
空字符串，空数组都不允许，数字 0 允许

#### Default

```ts
false;
```

#### Inherited from

`IEntityObject.required`

---

### sortable? \{#sortable\}

```ts
sortable?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:107](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L107)

是否可排序

#### Default

```ts
false;
```

#### Inherited from

`ISortable.sortable`

---

### type \{#type\}

```ts
type: 'uuid' | uuid;
```

Defined in: [rxio/src/entity/property-types.interface.ts:205](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L205)

---

### unique? \{#unique\}

```ts
unique?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:50](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L50)

是否唯一
如果为 true 那么这个数据得值不允许重复

#### Default

```ts
false;
```

#### Inherited from

`IEntityObject.unique`
