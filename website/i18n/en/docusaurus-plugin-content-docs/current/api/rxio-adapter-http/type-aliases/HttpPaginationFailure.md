# HttpPaginationFailure

```ts
type HttpPaginationFailure = 'shape_switch' | 'page_token_not_advancing' | 'empty_page_limit' | 'max_pages';
```

Defined in: [rxio-adapter-http/src/errors.ts:138](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/errors.ts#L138)

翻页 fail-fast 的四种成因（US-212 AC#7）。
