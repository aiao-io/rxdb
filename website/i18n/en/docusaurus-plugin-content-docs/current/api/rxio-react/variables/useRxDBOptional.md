# useRxDBOptional

```ts
const useRxDBOptional: UseRxDBOptional<RxDB> = defaultProvider.useRxDBOptional;
```

Defined in: [rxio-react/src/rxio-react.tsx:384](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-react/src/rxio-react.tsx#L384)

读取显式传入的 RxDB，或最近的 [RxDBProvider](/api/rxio-react/variables/RxDBProvider.md)，取不到时返回 `undefined`。

## Param

**db**

可选的显式数据库；省略时读取最近的 Provider。

## Returns

已就绪的实例；没有 Provider 或数据库尚未就绪时为 `undefined`

## Remarks

与 [useRxDB](/api/rxio-react/variables/useRxDB.md) 的区别只有「没有时怎么办」：这个不抛错，用于异步 source 下渲染 loading 态。
「没有 Provider」与「有 Provider 但尚未就绪」在这里都是 `undefined`，要区分时配合
[useHasRxDBProvider](/api/rxio-react/variables/useHasRxDBProvider.md)。
