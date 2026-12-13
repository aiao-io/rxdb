# useAdminStore()

```ts
function useAdminStore<T>(store): T;
```

Defined in: [packages/rx-admin-react/src/context.tsx:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/context.tsx#L49)

订阅一个外壳存储，返回当前快照；值变化时重新渲染。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                    | Description              |
| --------- | ----------------------------------------------------------------------- | ------------------------ |
| `store`   | [`ReadableStore`](/api/rx-admin/interfaces/ReadableStore.md)&lt;`T`&gt; | 外壳暴露的任一可读存储。 |

## Returns

`T`

当前值。
