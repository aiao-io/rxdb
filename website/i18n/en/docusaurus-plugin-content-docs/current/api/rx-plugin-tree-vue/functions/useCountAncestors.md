# useCountAncestors()

```ts
function useCountAncestors<T>(EntityType, options): AiaoRxResource<number>;
```

Defined in: [packages/rx-plugin-tree-vue/src/use-tree.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-tree-vue/src/use-tree.ts#L77)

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

[`AiaoRxResource`](/api/rx-vue/interfaces/AiaoRxResource.md)&lt;`number`&gt;

包含统计数的响应式资源对象
