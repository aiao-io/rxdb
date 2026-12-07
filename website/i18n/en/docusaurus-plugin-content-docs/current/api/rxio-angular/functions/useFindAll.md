# useFindAll()

```ts
function useFindAll<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [rxio-angular/src/hooks.ts:221](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-angular/src/hooks.ts#L221)

查找全部实体

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                | Description |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `EntityType` | `T`                                                                                                                                                                 | 实体类      |
| `options`    | [`UseOptions`](/api/rxio-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findAllOptions"`&gt;&gt; | 查询参数    |

## Returns

[`RxDBResource`](/api/rxio-angular/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

返回包含全部实体的资源 signal
