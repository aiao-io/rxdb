# DeleteHandler

Defined in: [rxio-adapter-http/src/http.interface.ts:204](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L204)

`delete` 的协议 mapping。

## Remarks

没有 `parse`：core 的 duck 返回 `Observable<void>`，响应体无处可去。

## Methods

### request() \{#request\}

```ts
request(ctx): HttpRequestSpec;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:205](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L205)

#### Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `ctx`     | [`DeleteContext`](/api/rxio-adapter-http/interfaces/DeleteContext.md) |

#### Returns

[`HttpRequestSpec`](/api/rxio-adapter-http/interfaces/HttpRequestSpec.md)
