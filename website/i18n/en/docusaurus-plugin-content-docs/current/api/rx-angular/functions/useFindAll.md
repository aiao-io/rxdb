# useFindAll()

```ts
function useFindAll<T>(EntityType, options): AiaoRxResource<InstanceType<T>[]>;
```

Defined in: [packages/rx-angular/src/hooks.ts:221](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L221)

查找全部实体

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                            | Description |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `EntityType` | `T`                                                                                                                                                             | 实体类      |
| `options`    | [`UseOptions`](/api/rx-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"findAllOptions"`&gt;&gt; | 查询参数    |

## Returns

[`AiaoRxResource`](/api/rx-angular/interfaces/AiaoRxResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

返回包含全部实体的资源 signal
