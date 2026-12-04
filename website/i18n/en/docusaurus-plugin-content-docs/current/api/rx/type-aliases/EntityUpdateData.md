---
sidebar_label: 'EntityUpdateData⟨T⟩'
---

# EntityUpdateData`<T>`

```ts
type EntityUpdateData<T> = Omit<Partial<InstanceType<T>>, 'id'> & object;
```

Defined in: [rx/src/entity/entity.interface.ts:246](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity.interface.ts#L246)

实体更新数据类型
用于表示更新实体时传递的数据结构

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Type Declaration

### id

```ts
id: EntityStaticType<T, 'idType'>;
```
