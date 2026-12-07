# useCount()

```ts
function useCount<T>(EntityType, options): RxDBResource<number>;
```

Defined in: [rxio-angular/src/hooks.ts:234](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-angular/src/hooks.ts#L234)

统计满足条件的实体数量

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                              | Description |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `EntityType` | `T`                                                                                                                                                               | 实体类      |
| `options`    | [`UseOptions`](/api/rxio-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"countOptions"`&gt;&gt; | 查询参数    |

## Returns

[`RxDBResource`](/api/rxio-angular/interfaces/RxDBResource.md)&lt;`number`&gt;

返回包含数量的资源 signal
