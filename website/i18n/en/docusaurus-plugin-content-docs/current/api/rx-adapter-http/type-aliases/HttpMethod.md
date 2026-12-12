# HttpMethod

```ts
type HttpMethod = "GET" | "HEAD" | "POST" | "PUT" | "PATCH" | "DELETE";
```

Defined in: [rx-adapter-http/src/http.interface.ts:23](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-http/src/http.interface.ts#L23)

handler 可以产出的 HTTP 方法。

## Remarks

含 `HEAD` 是为 `isTableExisted` 探测留的：判定只看状态码，拉响应体是白费带宽。
