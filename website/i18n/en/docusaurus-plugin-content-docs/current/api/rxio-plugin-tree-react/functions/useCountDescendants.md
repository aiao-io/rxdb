# useCountDescendants()

```ts
function useCountDescendants<T>(EntityType, options): RxDBResource<number>;
```

Defined in: [use-tree.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/use-tree.ts#L41)

统计树实体的后代数量。

## Type Parameters

| Type Parameter                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rxio-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                       | Description                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `EntityType` | `T`                                                                                                                                                                        | 树实体类型。               |
| `options`    | [`UseOptions`](/api/rxio-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"countDescendantsOptions"`&gt;&gt; | 树查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rxio-react/interfaces/RxDBResource.md)&lt;`number`&gt;

以 `0` 为初值的数量资源。
