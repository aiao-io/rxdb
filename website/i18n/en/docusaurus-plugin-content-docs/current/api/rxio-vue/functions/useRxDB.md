# useRxDB()

```ts
function useRxDB(): RxDB;
```

Defined in: [rxio-vue/src/rxio-vue.ts:225](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-vue/src/rxio-vue.ts#L225)

获取当前已就绪的 RxDB 实例。

## Returns

[`RxDB`](/api/rxio/classes/RxDB.md)

当前 RxDB 实例。

## Throws

没有 provider、数据库尚未就绪时各抛一条不同的文案；异步 source 创建失败时
原样抛出创建异常（与 Angular / React 同语义）。
