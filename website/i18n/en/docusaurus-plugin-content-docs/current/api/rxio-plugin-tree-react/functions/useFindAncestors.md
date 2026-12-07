# useFindAncestors()

```ts
function useFindAncestors<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [use-tree.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/use-tree.ts#L59)

查找树实体的全部祖先。

## Type Parameters

| Type Parameter                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rxio-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                    | Description                |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `EntityType` | `T`                                                                                                                                                                     | 树实体类型。               |
| `options`    | [`UseOptions`](/api/rxio-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findAncestorsOptions"`&gt;&gt; | 树查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rxio-react/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

祖先实体数组的查询资源。
