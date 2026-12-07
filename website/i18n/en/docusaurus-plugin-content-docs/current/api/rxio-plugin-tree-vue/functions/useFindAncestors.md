# useFindAncestors()

```ts
function useFindAncestors<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [use-tree.ts:59](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/use-tree.ts#L59)

查找树形结构下的所有祖先实体

## Type Parameters

| Type Parameter                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rxio-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                  | Description  |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `EntityType` | `T`                                                                                                                                                                   | 实体类       |
| `options`    | [`UseOptions`](/api/rxio-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findAncestorsOptions"`&gt;&gt; | 树形查询选项 |

## Returns

[`RxDBResource`](/api/rxio-vue/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

包含祖先实体的响应式资源对象
