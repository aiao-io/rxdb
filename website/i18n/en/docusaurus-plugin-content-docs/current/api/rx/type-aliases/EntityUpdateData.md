---
sidebar_label: 'EntityUpdateData⟨T⟩'
---

# EntityUpdateData`<T>`

```ts
type EntityUpdateData<T> = Omit<Partial<InstanceType<T>>, 'id'> & object;
```

Defined in: [rx/src/entity/entity.interface.ts:246](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity.interface.ts#L246)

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
