# useQueryTableHeadless

```ts
const useQueryTableHeadless: <T>(options) => UseQueryTableResult<T> = useQueryTable;
```

Defined in: [rxio-model-react/src/headless.ts:166](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/headless.ts#L166)

useQueryTableHeadless 的等价命名别名。

React 查询表格状态绑定；输入同步规则与 `useEntityList` 相同。

## Type Parameters

| Type Parameter                                                                                                             | Default type                                                             |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-react/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-react/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryTableControllerOptions`](/api/rxio-model-react/interfaces/QueryTableControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseQueryTableResult`](/api/rxio-model-react/interfaces/UseQueryTableResult.md)&lt;`T`&gt;
