# useRxDB()

```ts
function useRxDB(): RxDB;
```

Defined in: [rx-vue/src/rx-vue.ts:225](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-vue/src/rx-vue.ts#L225)

获取当前已就绪的 RxDB 实例。

## Returns

[`RxDB`](/api/rx/classes/RxDB.md)

当前 RxDB 实例。

## Throws

没有 provider、数据库尚未就绪时各抛一条不同的文案；异步 source 创建失败时
  原样抛出创建异常（与 Angular / React 同语义）。
