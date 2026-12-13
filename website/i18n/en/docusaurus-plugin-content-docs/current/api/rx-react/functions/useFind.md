# useFind()

```ts
function useFind<T>(EntityType, options): AiaoRxResource<InstanceType<T>[]>;
```

Defined in: [packages/rx-react/src/hooks.ts:222](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/hooks.ts#L222)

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

[`AiaoRxResource`](/api/rx-react/interfaces/AiaoRxResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

以空数组为初值的查询资源。
