# useFindByCursor()

```ts
function useFindByCursor<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [rxio-vue/src/hooks.ts:338](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-vue/src/hooks.ts#L338)

使用游标分页查找实体

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                 | Description                                          |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `EntityType` | `T`                                                                                                                                                                  | 实体类                                               |
| `options`    | [`UseOptions`](/api/rxio-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findByCursorOptions"`&gt;&gt; | 游标分页选项（where, orderBy, limit, after, before） |

## Returns

[`RxDBResource`](/api/rxio-vue/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

包含实体数组的响应式资源对象
