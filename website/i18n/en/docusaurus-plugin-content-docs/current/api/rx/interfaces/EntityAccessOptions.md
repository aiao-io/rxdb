# EntityAccessOptions

Defined in: [rx/src/entity/entity-options.interface.ts:124](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/entity-options.interface.ts#L124)

实体的访问声明（US-029）

## Remarks

只声明「一行属于哪个作用域」；每个写操作要哪项权限由 [EntityPermissionOptions](/api/rx/interfaces/EntityPermissionOptions.md) 的规则形式声明。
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

Defined in: [rx/src/entity/entity-options.interface.ts:126](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/entity-options.interface.ts#L126)

行所属的作用域
