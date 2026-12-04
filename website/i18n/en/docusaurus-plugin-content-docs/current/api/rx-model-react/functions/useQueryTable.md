# useQueryTable()

```ts
function useQueryTable<T>(options?): UseQueryTableResult<T>;
```

Defined in: [rx-model-react/src/headless.ts:160](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/headless.ts#L160)

React 查询表格状态绑定；输入同步规则与 `useEntityList` 相同。

## Type Parameters

| Type Parameter                                                                                                     | Default type                                                           |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model-react/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model-react/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryTableControllerOptions`](/api/rx-model-react/interfaces/QueryTableControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseQueryTableResult`](/api/rx-model-react/interfaces/UseQueryTableResult.md)&lt;`T`&gt;
