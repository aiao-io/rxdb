# RxDBAdapters

Defined in: [rxio/src/rxio-adapter.ts:1243](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L1243)

已注册适配器的类型注册表

## Remarks

这个接口**有意为空**：每个适配器包用 `declare module '@aiao/rxio'` 把自己的名字
与实现类合并进来（`rxio-adapter-sqlite` / `-sqlite-wasm` / `-wa-sqlite` /
`-pglite` / `-sqliteai` 五个包都这么做）。

此前这里带着 `[name: string]: IRxDBAdapter` 索引签名，
于是 `keyof RxDBAdapters` 恒为 `string`、`RxDBAdapters[K]` 恒为 `IRxDBAdapter` ——
那五处 `declare module` **一个都没生效**，`getAdapter('sqlite')` 永远只能拿到基接口。
索引签名已删除；「名字可以是任意字符串」这件事改由
[RxDBAdapterName](/api/rxio/type-aliases/RxDBAdapterName.md) 和 `getAdapter` 的宽松重载承担。

## Example

```ts
declare module '@aiao/rxio' {
  interface RxDBAdapters {
    sqlite: RxDBAdapterSqlite;
  }
}
```
