# StringProperty

Defined in: [rxio/src/entity/property-types.interface.ts:217](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L217)

变长字符串属性

## Remarks

不带长度上限：各适配器落到 `TEXT`（SQLite 系无长度概念，PGlite 用无约束 `text`），
长度校验属于业务层。需要受控取值集合用 [EnumProperty](/api/rxio/interfaces/EnumProperty.md)，
需要整段结构化数据用 [JSONProperty](/api/rxio/interfaces/JSONProperty.md)，别拿字符串手动序列化。

## Extends

- `IEntityObject`
- `ISortable`

## Properties

### check? \{#check\}

```ts
check?: PropertyCheckRule;
```

Defined in: [rxio/src/entity/property-types.interface.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L95)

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

Defined in: [rxio/src/entity/property-types.interface.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L37)

数据库中的列名称
没有填写就是 name 一样

#### Inherited from

`IEntityObject.columnName`

---

### default? \{#default\}

```ts
default?: string | (() => string);
```

Defined in: [rxio/src/entity/property-types.interface.ts:223](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L223)

---

### displayName? \{#displayname\}

```ts
displayName?: string;
```

Defined in: [rxio/src/entity/property-types.interface.ts:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L43)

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

Defined in: [rxio/src/entity/property-types.interface.ts:84](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L84)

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

### format? \{#format\}

```ts
format?:
  | PlainTextFormat
  | MultilineTextFormat
  | RichTextFormat
  | UrlFormat
  | EmailFormat
  | PhoneFormat
  | CodeFormat
  | ColorFormat;
```

Defined in: [rxio/src/entity/property-types.interface.ts:235](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L235)

字段语义标注，只影响展示与前端控件选择，不改变运行时值类型

#### Default

```ts
{
  kind: 'plainText';
}
```

---

### name \{#name\}

```ts
name: Uncapitalize<string>;
```

Defined in: [rxio/src/entity/property-types.interface.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L31)

名字
非大写开头的英文单词，只能包含英文单词和下划线

#### Inherited from

`IEntityObject.name`

---

### nullable? \{#nullable\}

```ts
nullable?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:64](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L64)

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

Defined in: [rxio/src/entity/property-types.interface.ts:221](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L221)

是否为主键

---

### readonly? \{#readonly\}

```ts
readonly?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:58](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L58)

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

Defined in: [rxio/src/entity/property-types.interface.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L73)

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

Defined in: [rxio/src/entity/property-types.interface.ts:230](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L230)

是否纳入全局搜索（FTS5 外部内容表）
仅对 `StringProperty` / `EnumProperty` / `StringArrayProperty` 有效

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

Defined in: [rxio/src/entity/property-types.interface.ts:107](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L107)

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
type: 'string' | string;
```

Defined in: [rxio/src/entity/property-types.interface.ts:222](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L222)

---

### unique? \{#unique\}

```ts
unique?: boolean;
```

Defined in: [rxio/src/entity/property-types.interface.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/property-types.interface.ts#L50)

是否唯一
如果为 true 那么这个数据得值不允许重复

#### Default

```ts
false;
```

#### Inherited from

`IEntityObject.unique`
