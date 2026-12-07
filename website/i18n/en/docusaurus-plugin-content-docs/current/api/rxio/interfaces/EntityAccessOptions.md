# EntityAccessOptions

Defined in: [rxio/src/entity/entity-options.interface.ts:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-options.interface.ts#L123)

实体的访问声明（US-029）

## Remarks

只声明「一行属于哪个作用域」；每个写操作要哪项权限由 [EntityPermissionOptions](/api/rxio/interfaces/EntityPermissionOptions.md) 的规则形式声明。
沿原型链就近继承：子类不声明时沿用父类的整份声明，声明了就整体覆盖。
不影响读：读授权按分区（US-033），本地不按作用域隐藏已经同步下来的行。

## Example

```typescript
@Entity({
  name: 'CatalogItem',
  access: { scope: { property: 'tenantId', prefix: 'tenant:' } },
  permissions: {
    create: { requires: 'edit' },
    update: { requires: 'edit' },
    delete: `{ requires: 'edit' }`
  }
})
class CatalogItem extends EntityBase {}
```

## Properties

### scope \{#scope\}

```ts
readonly scope: EntityAccessScopeOptions;
```

Defined in: [rxio/src/entity/entity-options.interface.ts:125](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-options.interface.ts#L125)

行所属的作用域
