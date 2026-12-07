# IsTableExistedHandler

Defined in: [rxio-adapter-http/src/http.interface.ts:223](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L223)

`isTableExisted()` 的协议 mapping。

## Remarks

只需给出探测请求：判定完全由适配器按 HTTP 状态码做（2xx → `true`、404 → `false`、
其余与传输失败 → 抛错）。**handler 拿不到 status**，所以这里没有 `parse`——
「不知道」和「不存在」必须区分，而只有 transport 那一层看得见状态码。

## Methods

### request() \{#request\}

```ts
request(ctx): HttpRequestSpec;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:224](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L224)

#### Parameters

| Parameter        | Type                          |
| ---------------- | ----------------------------- |
| `ctx`            | \{ `entityName`: `string`; \} |
| `ctx.entityName` | `string`                      |

#### Returns

[`HttpRequestSpec`](/api/rxio-adapter-http/interfaces/HttpRequestSpec.md)
