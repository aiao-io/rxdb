# useQueryBuilderHeadless

```ts
const useQueryBuilderHeadless: <T>(options) => UseQueryBuilderResult<T> = useQueryBuilder;
```

Defined in: [packages/rx-model-vue/src/headless.ts:66](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-model-vue/src/headless.ts#L66)

Equivalent naming alias of useQueryBuilderHeadless.

Vue query builder binding, deeply syncing field metadata.

## Type Parameters

| Type Parameter                          | Default type                        |
| --------------------------------------- | ----------------------------------- |
| <a id="type-parameter-__typet"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------- |
| `options?` | [`QueryBuilderControllerOptions`](../interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseQueryBuilderResult`](../interfaces/UseQueryBuilderResult.md)&lt;`T`&gt;
