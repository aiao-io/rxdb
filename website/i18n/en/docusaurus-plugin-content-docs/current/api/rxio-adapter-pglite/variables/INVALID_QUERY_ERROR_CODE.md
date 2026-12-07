# INVALID_QUERY_ERROR_CODE

```ts
const INVALID_QUERY_ERROR_CODE: 'INVALID_QUERY';
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:128](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L128)

查询编译失败的错误码：`where` / `orderBy` 无法被翻译成 SQL。

## Remarks

成因**只在调用方给的查询本身**——未知字段、非法算子、值形状不对、非法排序方向等。
上层（如把适配器架在 HTTP 后面的服务端）据此把这一类判成 4xx，其余
[RxdbAdapterPGliteError](/api/rxio-adapter-pglite/classes/RxdbAdapterPGliteError.md) 一律按服务端故障处理：没有这个码，内部失败
（`Unsupported repository type`、`DURABILITY_LOST` 等）会被整类误判成客户端错误。

不覆盖 bigint / binary 的查询值转换——那条路抛的是 `TypeError`，不是本类。
