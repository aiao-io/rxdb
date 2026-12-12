# HttpPaginationFailure

```ts
type HttpPaginationFailure = 
  | "shape_switch"
  | "page_token_not_advancing"
  | "empty_page_limit"
  | "max_pages";
```

Defined in: [rx-adapter-http/src/errors.ts:138](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-http/src/errors.ts#L138)

翻页 fail-fast 的四种成因（US-212 AC#7）。
