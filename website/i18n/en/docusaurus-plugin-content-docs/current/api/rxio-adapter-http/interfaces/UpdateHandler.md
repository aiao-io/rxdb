# UpdateHandler

Defined in: [rxio-adapter-http/src/http.interface.ts:192](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L192)

`update` 的协议 mapping。

## Methods

### parse() \{#parse\}

```ts
parse(body, ctx): unknown;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:195](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L195)

解析写入后的完整实体，回执契约同 [CreateHandler.parse](/api/rxio-adapter-http/interfaces/CreateHandler.md#parse)

#### Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `body`    | `unknown`                                                             |
| `ctx`     | [`UpdateContext`](/api/rxio-adapter-http/interfaces/UpdateContext.md) |

#### Returns

`unknown`

---

### request() \{#request\}

```ts
request(ctx): HttpRequestSpec;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:193](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L193)

#### Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `ctx`     | [`UpdateContext`](/api/rxio-adapter-http/interfaces/UpdateContext.md) |

#### Returns

[`HttpRequestSpec`](/api/rxio-adapter-http/interfaces/HttpRequestSpec.md)
