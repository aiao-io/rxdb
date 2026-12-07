# SearchSourceLike

Defined in: [rxio-plugin-search/dist/types.d.ts:106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L106)

暴露 `search()` 方法的最小数据源形状（`RxDB` / `RxCollection`）。

三端绑定层（Angular / React / Vue）共用此约束，避免重复声明导致漂移。
`query` 仅接受 `string`：Observable 输入由调用方在 source 内部桥接。

## Methods

### search() \{#search\}

```ts
search(query, options?): SearchHandle;
```

Defined in: [rxio-plugin-search/dist/types.d.ts:107](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/dist/types.d.ts#L107)

#### Parameters

| Parameter  | Type                                                                           |
| ---------- | ------------------------------------------------------------------------------ |
| `query`    | `string`                                                                       |
| `options?` | [`SearchOptions`](/api/rxio-plugin-search-angular/interfaces/SearchOptions.md) |

#### Returns

[`SearchHandle`](/api/rxio-plugin-search-angular/interfaces/SearchHandle.md)
