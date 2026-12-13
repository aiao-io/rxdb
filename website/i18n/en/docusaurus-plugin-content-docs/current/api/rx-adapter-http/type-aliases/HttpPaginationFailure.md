# HttpPaginationFailure

```ts
type HttpPaginationFailure = 'shape_switch' | 'page_token_not_advancing' | 'empty_page_limit' | 'max_pages';
```

Defined in: [packages/rx-adapter-http/src/errors.ts:138](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/errors.ts#L138)

翻页 fail-fast 的四种成因（US-212 AC#7）。
