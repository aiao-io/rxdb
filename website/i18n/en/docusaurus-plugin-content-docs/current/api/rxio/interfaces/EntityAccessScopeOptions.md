# EntityAccessScopeOptions

Defined in: [rxio/src/entity/entity-options.interface.ts:90](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-options.interface.ts#L90)

行所属的作用域：作用域键 = `prefix` + 属性值（US-029）

## Remarks

`property` 必须是实体（含继承）上已声明的普通属性：`string` 或 `uuid` 类型、不可空、不加密、不是计算属性，
也不是关系生成的外键列。不满足就在 `RxDB.init()` 报错，引擎不自动补列。

审计字段（`createdBy` / `updatedBy`）不能当作用域：它们可空，推送时还会被推送那一刻的身份覆盖。
「仅所有者」就是作用域的特例：作用域取所有者属性、前缀 `user:`。

## Properties

### prefix? \{#prefix\}

```ts
readonly prefix?: string;
```

Defined in: [rxio/src/entity/entity-options.interface.ts:98](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-options.interface.ts#L98)

作用域键前缀，如 `'tenant:'`

#### Default

```ts
'';
```

---

### property \{#property\}

```ts
readonly property: string;
```

Defined in: [rxio/src/entity/entity-options.interface.ts:92](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-options.interface.ts#L92)

作用域属性名，如 `'tenantId'`
