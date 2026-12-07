# PermissionViolation

Defined in: [rxio/src/entity/entity-permissions.ts:124](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-permissions.ts#L124)

一条权限违规：哪个实体的哪个写操作被公开写入口拒绝

## Remarks

`'system'` 的违规恰是这三个字段（US-027）。规则形式的违规（US-029）是它的扩展
[PermissionRuleViolation](/api/rxio/interfaces/PermissionRuleViolation.md)，多带行 id、作用域、所需权限与原因，用 [isPermissionRuleViolation](/api/rxio/functions/isPermissionRuleViolation.md) 区分。

## Extended by

- [`PermissionRuleViolation`](/api/rxio/interfaces/PermissionRuleViolation.md)

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rxio/src/entity/entity-permissions.ts:128](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-permissions.ts#L128)

实体名（元数据里的 `name`）

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [rxio/src/entity/entity-permissions.ts:126](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-permissions.ts#L126)

实体所在命名空间

---

### operation \{#operation\}

```ts
readonly operation: EntityOperation;
```

Defined in: [rxio/src/entity/entity-permissions.ts:130](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-permissions.ts#L130)

被拒绝的写操作
