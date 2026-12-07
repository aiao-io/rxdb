# HttpPaginationFailure

```ts
type HttpPaginationFailure = 'shape_switch' | 'page_token_not_advancing' | 'empty_page_limit' | 'max_pages';
```

Defined in: [rxio-adapter-http/src/errors.ts:138](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-http/src/errors.ts#L138)

翻页 fail-fast 的四种成因（US-212 AC#7）。
