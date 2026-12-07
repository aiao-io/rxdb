# useSearch()

```ts
function useSearch(source, options?): UseSearchReturn;
```

Defined in: [rxio-plugin-search-react/src/use-search.ts:90](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search-react/src/use-search.ts#L90)

将 `SearchHandle` 的响应式输出适配为 React hook。

## Parameters

| Parameter  | Type                                                                               | Description                                                                           |
| ---------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `source`   | [`SearchSourceLike`](/api/rxio-plugin-search-react/interfaces/SearchSourceLike.md) | 暴露 `search()` 方法的数据源（`RxDB` / `RxCollection`）                               |
| `options?` | [`SearchOptions`](/api/rxio-plugin-search-react/interfaces/SearchOptions.md)       | 单次调用级 [SearchOptions](/api/rxio-plugin-search-react/interfaces/SearchOptions.md) |

## Returns

[`UseSearchReturn`](/api/rxio-plugin-search-react/interfaces/UseSearchReturn.md)

## Example

```tsx
const { query, setQuery, results, state } = useSearch(db, { debounce: 200 });
return <input value={query} onChange={e => setQuery(e.target.value)} />;
```
