# useFindByCursor()

```ts
function useFindByCursor<T>(EntityType, options): AiaoRxResource<InstanceType<T>[]>;
```

Defined in: [packages/rx-angular/src/hooks.ts:203](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L203)

使用游标分页查找实体

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                 | Description |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `EntityType` | `T`                                                                                                                                                                  | 实体类      |
| `options`    | [`UseOptions`](/api/rx-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"findByCursorOptions"`&gt;&gt; | 游标参数    |

## Returns

[`AiaoRxResource`](/api/rx-angular/interfaces/AiaoRxResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

返回包含实体数组的资源 signal
