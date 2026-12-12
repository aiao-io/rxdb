# useCountDescendants()

```ts
function useCountDescendants<T>(EntityType, options): RxDBResource<number>;
```

Defined in: [rx-plugin-tree-react/src/use-tree.ts:41](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-tree-react/src/use-tree.ts#L41)

统计树实体的后代数量。

## Type Parameters

| Type Parameter                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rx-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                   | Description                |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `EntityType` | `T`                                                                                                                                                                    | 树实体类型。               |
| `options`    | [`UseOptions`](/api/rx-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"countDescendantsOptions"`&gt;&gt; | 树查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rx-react/interfaces/RxDBResource.md)&lt;`number`&gt;

以 `0` 为初值的数量资源。
