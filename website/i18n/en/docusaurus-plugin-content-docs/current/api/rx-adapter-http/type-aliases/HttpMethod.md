# HttpMethod

```ts
type HttpMethod = 'GET' | 'HEAD' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
```

Defined in: [packages/rx-adapter-http/src/http.interface.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/http.interface.ts#L23)

handler 可以产出的 HTTP 方法。

## Remarks

含 `HEAD` 是为 `isTableExisted` 探测留的：判定只看状态码，拉响应体是白费带宽。
