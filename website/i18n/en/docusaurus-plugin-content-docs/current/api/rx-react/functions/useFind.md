# useFind()

```ts
function useFind<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [rx-react/src/hooks.ts:222](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-react/src/hooks.ts#L222)

查找多个匹配实体。

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                       | Description                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `EntityType` | `T`                                                                                                                                                        | 实体类型。                      |
| `options`    | [`UseOptions`](/api/rx-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"findOptions"`&gt;&gt; | `find` 查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rx-react/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

以空数组为初值的查询资源。
