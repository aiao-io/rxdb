# useAdminStore()

```ts
function useAdminStore<T>(store): T;
```

Defined in: [context.tsx:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/context.tsx#L49)

订阅一个外壳存储，返回当前快照；值变化时重新渲染。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                      | Description              |
| --------- | ------------------------------------------------------------------------- | ------------------------ |
| `store`   | [`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md)&lt;`T`&gt; | 外壳暴露的任一可读存储。 |

## Returns

`T`

当前值。
