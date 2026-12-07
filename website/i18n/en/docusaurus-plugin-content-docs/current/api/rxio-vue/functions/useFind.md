# useFind()

```ts
function useFind<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [rxio-vue/src/hooks.ts:325](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-vue/src/hooks.ts#L325)

查找匹配条件的多个实体

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                         | Description |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `EntityType` | `T`                                                                                                                                                          | 实体类      |
| `options`    | [`UseOptions`](/api/rxio-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findOptions"`&gt;&gt; | 查询选项    |

## Returns

[`RxDBResource`](/api/rxio-vue/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

包含实体数组的响应式资源对象
