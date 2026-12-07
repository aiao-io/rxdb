# EnumProperty

Defined in: [rxio/src/entity/property-types.interface.ts:256](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L256)

受控取值集合属性

## Remarks

存储形态就是字符串，和 [StringProperty](/api/rxio/interfaces/StringProperty.md) 在库里没有区别——`enum` 收窄的是
**类型与元数据**，不是数据库层的约束。因此已经落盘的行不会因为后来从 `enum` 里删掉一个值
而变得读不出来；清理历史值是迁移的事。

`enum` 声明为 `readonly string[]`，用 `as const` 传入才能让实体字段推断成字面量联合而非 `string`。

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
default?: string | (() => string);
```

Defined in: [rxio/src/entity/property-types.interface.ts:270](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L270)

默认值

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

### enum \{#enum\}

```ts
enum: readonly string[];
```

Defined in: [rxio/src/entity/property-types.interface.ts:266](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L266)

枚举选项列表
定义该字段允许的所有枚举值

#### Example

```ts
['active', 'inactive', 'pending'];
```

---

### format? \{#format\}

```ts
format?: SingleSelectFormat;
```

Defined in: [rxio/src/entity/property-types.interface.ts:281](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L281)

字段语义标注。枚举属性只能声明单选

#### Default

```ts
{
  kind: 'singleSelect';
}
```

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

### options? \{#options\}

```ts
options?: Readonly<Record<string, FieldOptionDisplay>>;
```

Defined in: [rxio/src/entity/property-types.interface.ts:285](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L285)

枚举值的展示元数据，键必须是 `enum` 的子集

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

### searchable? \{#searchable\}

```ts
searchable?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:276](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L276)

是否纳入全局搜索（按原始字符串索引）

#### Default

```ts
false;
```

#### See

@aiao/rxio-plugin-search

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
type: "enum" | enum;
```

Defined in: [rxio/src/entity/property-types.interface.ts:260](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L260)

属性类型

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
