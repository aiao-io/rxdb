# useRxDBOptional()

```ts
function useRxDBOptional(): RxDB | undefined;
```

Defined in: [rxio-angular/src/rxio.provider.ts:157](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-angular/src/rxio.provider.ts#L157)

读取当前注入器中的 RxDB 实例，未就绪时返回 `undefined`。

## Returns

[`RxDB`](/api/rxio/classes/RxDB.md) \| `undefined`

已就绪的 RxDB 实例；尚未就绪或创建失败时为 `undefined`

## Remarks

与 [useRxDB](/api/rxio-angular/functions/useRxDB.md) 的区别只有「没有时怎么办」：这个不抛错，用于异步 source 下
渲染 loading 态。没有 [provideRxDB](/api/rxio-angular/functions/provideRxDB.md) 时同样返回 `undefined` 而不抛错。
必须在注入上下文中调用。
