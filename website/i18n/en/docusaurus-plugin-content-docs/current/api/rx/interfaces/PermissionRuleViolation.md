# PermissionRuleViolation

Defined in: [rx/src/entity/entity-permissions.ts:147](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-permissions.ts#L147)

一条规则形式的违规：哪一行在哪个作用域上缺哪项权限（US-029）

## Remarks

一行一个作用域一条：update 改了作用域属性时前像与写后的作用域分开判，两边都缺就是两条。

## Extends

- [`PermissionViolation`](/api/rx/interfaces/PermissionViolation.md)

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rx/src/entity/entity-permissions.ts:128](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-permissions.ts#L128)

实体名（元数据里的 `name`）

#### Inherited from

[`PermissionViolation`](/api/rx/interfaces/PermissionViolation.md).[`entity`](/api/rx/interfaces/PermissionViolation.md#entity)

---

### id \{#id\}

```ts
readonly id: RxDBEntityId;
```

Defined in: [rx/src/entity/entity-permissions.ts:149](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-permissions.ts#L149)

被拒的行

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [rx/src/entity/entity-permissions.ts:126](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-permissions.ts#L126)

实体所在命名空间

#### Inherited from

[`PermissionViolation`](/api/rx/interfaces/PermissionViolation.md).[`namespace`](/api/rx/interfaces/PermissionViolation.md#namespace)

---

### operation \{#operation\}

```ts
readonly operation: EntityOperation;
```

Defined in: [rx/src/entity/entity-permissions.ts:130](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-permissions.ts#L130)

被拒绝的写操作

#### Inherited from

[`PermissionViolation`](/api/rx/interfaces/PermissionViolation.md).[`operation`](/api/rx/interfaces/PermissionViolation.md#operation)

---

### reason \{#reason\}

```ts
readonly reason: PermissionRuleViolationReason;
```

Defined in: [rx/src/entity/entity-permissions.ts:155](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-permissions.ts#L155)

被拒的原因

---

### requires \{#requires\}

```ts
readonly requires: string;
```

Defined in: [rx/src/entity/entity-permissions.ts:153](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-permissions.ts#L153)

所需的成员权限

---

### scope \{#scope\}

```ts
readonly scope: string | null;
```

Defined in: [rx/src/entity/entity-permissions.ts:151](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-permissions.ts#L151)

行的作用域键；作用域属性没有值时为 `null`
