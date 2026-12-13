# DeleteHandler

Defined in: [packages/rx-adapter-http/src/http.interface.ts:204](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/http.interface.ts#L204)

`delete` 的协议 mapping。

## Remarks

没有 `parse`：core 的 duck 返回 `Observable<void>`，响应体无处可去。

## Methods

### request() \{#request\}

```ts
request(ctx): HttpRequestSpec;
```

Defined in: [packages/rx-adapter-http/src/http.interface.ts:205](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/http.interface.ts#L205)

#### Parameters

| Parameter | Type                                                                |
| --------- | ------------------------------------------------------------------- |
| `ctx`     | [`DeleteContext`](/api/rx-adapter-http/interfaces/DeleteContext.md) |

#### Returns

[`HttpRequestSpec`](/api/rx-adapter-http/interfaces/HttpRequestSpec.md)
