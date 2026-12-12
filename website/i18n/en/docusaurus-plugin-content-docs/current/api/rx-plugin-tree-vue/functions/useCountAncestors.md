# useCountAncestors()

```ts
function useCountAncestors<T>(EntityType, options): RxDBResource<number>;
```

Defined in: [rx-plugin-tree-vue/src/use-tree.ts:77](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-tree-vue/src/use-tree.ts#L77)

统计树形结构下的祖先实体数

## Type Parameters

| Type Parameter                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rx-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                               | Description  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| `EntityType` | `T`                                                                                                                                                                | 实体类       |
| `options`    | [`UseOptions`](/api/rx-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"countAncestorsOptions"`&gt;&gt; | 树形查询选项 |

## Returns

[`RxDBResource`](/api/rx-vue/interfaces/RxDBResource.md)&lt;`number`&gt;

包含统计数的响应式资源对象
