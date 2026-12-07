# VersionHandler

Defined in: [rxio-adapter-http/src/http.interface.ts:209](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L209)

`version()` 的协议 mapping。

## Methods

### parse() \{#parse\}

```ts
parse(body): string;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:212](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L212)

解析出**远端服务端版本**，与 sqlite / pglite / supabase 三家口径一致

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `body`    | `unknown` |

#### Returns

`string`

---

### request() \{#request\}

```ts
request(): HttpRequestSpec;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:210](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L210)

#### Returns

[`HttpRequestSpec`](/api/rxio-adapter-http/interfaces/HttpRequestSpec.md)
