# useFindOne()

```ts
function useFindOne<T>(EntityType, options): RxDBResource<InstanceType<T> | undefined>;
```

Defined in: [rx-vue/src/hooks.ts:289](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-vue/src/hooks.ts#L289)

查找匹配条件的单个实体

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                        | Description                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `EntityType` | `T`                                                                                                                                                         | 实体类                         |
| `options`    | [`UseOptions`](/api/rx-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"findOneOptions"`&gt;&gt; | 查询选项（where 子句、排序等） |

## Returns

[`RxDBResource`](/api/rx-vue/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt; \| `undefined`&gt;

包含实体的响应式资源对象
