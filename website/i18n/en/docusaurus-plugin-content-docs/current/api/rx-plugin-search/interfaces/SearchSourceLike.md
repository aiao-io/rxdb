# SearchSourceLike

Defined in: [packages/rx-plugin-search/src/types.ts:112](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L112)

暴露 `search()` 方法的最小数据源形状（`AiaoRx` / `RxCollection`）。

三端绑定层（Angular / React / Vue）共用此约束，避免重复声明导致漂移。
`query` 仅接受 `string`：Observable 输入由调用方在 source 内部桥接。

## Methods

### search() \{#search\}

```ts
search(query, options?): SearchHandle;
```

Defined in: [packages/rx-plugin-search/src/types.ts:113](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L113)

#### Parameters

| Parameter  | Type                                                                 |
| ---------- | -------------------------------------------------------------------- |
| `query`    | `string`                                                             |
| `options?` | [`SearchOptions`](/api/rx-plugin-search/interfaces/SearchOptions.md) |

#### Returns

[`SearchHandle`](/api/rx-plugin-search/interfaces/SearchHandle.md)
