# useFindByCursor()

```ts
function useFindByCursor<T>(EntityType, options): RxDBResource<InstanceType<T>[]>;
```

Defined in: [rx-react/src/hooks.ts:235](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/rx-react/src/hooks.ts#L235)

使用游标分页查找实体。

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                               | Description                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `EntityType` | `T`                                                                                                                                                                | 实体类型。                                                       |
| `options`    | [`UseOptions`](/api/rx-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"findByCursorOptions"`&gt;&gt; | `findByCursor` 查询选项；`after` / `before` 可使用合法实体游标。 |

## Returns

[`RxDBResource`](/api/rx-react/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt;[]&gt;

当前页实体数组的查询资源。
