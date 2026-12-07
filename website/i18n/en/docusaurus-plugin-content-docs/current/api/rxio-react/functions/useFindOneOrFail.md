# useFindOneOrFail()

```ts
function useFindOneOrFail<T>(EntityType, options): RxDBResource<InstanceType<T> | undefined>;
```

Defined in: [rxio-react/src/hooks.ts:204](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-react/src/hooks.ts#L204)

查找第一个匹配实体，仓库未找到时把错误写入资源。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                    | Description                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `EntityType` | `T`                                                                                                                                                                     | 实体类型。                               |
| `options`    | [`UseOptions`](/api/rxio-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findOneOrFailOptions"`&gt;&gt; | `findOneOrFail` 查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rxio-react/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt; \| `undefined`&gt;

未匹配时 `error` 有值且 `hasValue` 为 `false` 的查询资源。
