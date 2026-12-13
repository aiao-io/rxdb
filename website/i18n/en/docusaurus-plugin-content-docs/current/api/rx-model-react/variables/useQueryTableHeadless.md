# useQueryTableHeadless

```ts
const useQueryTableHeadless: <T>(options) => UseQueryTableResult<T> = useQueryTable;
```

Defined in: [packages/rx-model-react/src/headless.ts:166](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/headless.ts#L166)

useQueryTableHeadless 的等价命名别名。

React 查询表格状态绑定；输入同步规则与 `useEntityList` 相同。

## Type Parameters

| Type Parameter                                                                                                           | Default type                                                           |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rx-model-react/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model-react/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryTableControllerOptions`](/api/rx-model-react/interfaces/QueryTableControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseQueryTableResult`](/api/rx-model-react/interfaces/UseQueryTableResult.md)&lt;`T`&gt;
