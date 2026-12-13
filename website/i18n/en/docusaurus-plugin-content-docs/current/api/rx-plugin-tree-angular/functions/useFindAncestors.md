# useFindAncestors()

```ts
function useFindAncestors<T>(EntityType, options): AiaoRxResource<InstanceType<T>[]>;
```

Defined in: [packages/rx-plugin-tree-angular/src/use-tree.ts:59](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-tree-angular/src/use-tree.ts#L59)

查找树结构中的所有祖先实体

## Type Parameters

| Type Parameter                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rx-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                    | Description |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- | ----------- |
| `EntityType` | `T`                                                                                                                     | 实体类      |
| `options`    | `UseOptions`&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"findAncestorsOptions"`&gt;&gt; | 树查询参数  |

## Returns

`AiaoRxResource`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

返回包含祖先实体的资源 signal
