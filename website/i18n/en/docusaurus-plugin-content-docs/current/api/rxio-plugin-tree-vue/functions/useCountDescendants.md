# useCountDescendants()

```ts
function useCountDescendants<T>(EntityType, options): RxDBResource<number>;
```

Defined in: [use-tree.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/use-tree.ts#L41)

统计树形结构下的子孙实体数

## Type Parameters

| Type Parameter                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rxio-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                     | Description  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| `EntityType` | `T`                                                                                                                                                                      | 实体类       |
| `options`    | [`UseOptions`](/api/rxio-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"countDescendantsOptions"`&gt;&gt; | 树形查询选项 |

## Returns

[`RxDBResource`](/api/rxio-vue/interfaces/RxDBResource.md)&lt;`number`&gt;

包含统计数的响应式资源对象
