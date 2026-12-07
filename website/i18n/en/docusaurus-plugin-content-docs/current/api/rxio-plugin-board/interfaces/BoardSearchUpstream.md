# BoardSearchUpstream

Defined in: [rxio-plugin-board/src/search/board-search-source.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/search/board-search-source.ts#L41)

上游全文源：取全部命中所需的单 collection 检索（插件实例或测试替身）。

## Methods

### searchCollection() \{#searchcollection\}

```ts
searchCollection(
   collection,
   query,
   options?
): SearchHandle;
```

Defined in: [rxio-plugin-board/src/search/board-search-source.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/search/board-search-source.ts#L42)

#### Parameters

| Parameter    | Type                                                                   |
| ------------ | ---------------------------------------------------------------------- |
| `collection` | `string`                                                               |
| `query`      | `string`                                                               |
| `options?`   | [`SearchOptions`](/api/rxio-plugin-search/interfaces/SearchOptions.md) |

#### Returns

[`SearchHandle`](/api/rxio-plugin-board/interfaces/SearchHandle.md)
