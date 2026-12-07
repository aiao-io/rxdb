# useRxDBOptional()

```ts
function useRxDBOptional(): RxDB | undefined;
```

Defined in: [rxio-vue/src/rxio-vue.ts:249](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-vue/src/rxio-vue.ts#L249)

获取当前已就绪的 RxDB 实例，取不到时返回 `undefined`。

## Returns

[`RxDB`](/api/rxio/classes/RxDB.md) \| `undefined`

已就绪的实例；没有 provider 或数据库尚未就绪时为 `undefined`

## Remarks

与 [useRxDB](/api/rxio-vue/functions/useRxDB.md) 的区别只有「没有时怎么办」：这个不抛错，用于异步 source 下渲染 loading 态。
语义与 [injectRxDB](/api/rxio-vue/variables/injectRxDB.md) 相同，区别只有缺 provider 时**不发** Vue 的 injection 告警 ——
可选读取本就允许没有 provider。名字与 Angular / React 的 `useRxDBOptional` 对齐。
