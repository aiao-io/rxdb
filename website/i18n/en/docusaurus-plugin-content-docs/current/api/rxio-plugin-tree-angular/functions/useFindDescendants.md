# useFindDescendants()

```ts
function useFindDescendants<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [use-tree.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/use-tree.ts#L23)

查找树结构中的所有子孙实体

## Type Parameters

| Type Parameter                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`TreeEntityType`](/api/rxio-plugin-tree/type-aliases/TreeEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                        | Description                    |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `EntityType` | `T`                                                                                                                         | 实体类                         |
| `options`    | `UseOptions`&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findDescendantsOptions"`&gt;&gt; | 树查询参数（entityId、深度等） |

## Returns

`RxDBResource`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

返回包含子孙实体的资源 signal
