# useFindDescendants()

```ts
function useFindDescendants<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [use-tree.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/use-tree.ts#L23)

查找树实体的全部后代。

## Type Parameters

| Type Parameter                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rxio-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                      | Description                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `EntityType` | `T`                                                                                                                                                                       | 树实体类型。               |
| `options`    | [`UseOptions`](/api/rxio-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findDescendantsOptions"`&gt;&gt; | 树查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rxio-react/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

后代实体数组的查询资源。
