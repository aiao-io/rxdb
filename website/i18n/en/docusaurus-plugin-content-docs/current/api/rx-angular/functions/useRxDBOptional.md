# useRxDBOptional()

```ts
function useRxDBOptional(): RxDB | undefined;
```

Defined in: [rx-angular/src/rx.provider.ts:157](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-angular/src/rx.provider.ts#L157)

读取当前注入器中的 RxDB 实例，未就绪时返回 `undefined`。

## Returns

[`RxDB`](/api/rx/classes/RxDB.md) \| `undefined`

已就绪的 RxDB 实例；尚未就绪或创建失败时为 `undefined`

## Remarks

与 [useRxDB](/api/rx-angular/functions/useRxDB.md) 的区别只有「没有时怎么办」：这个不抛错，用于异步 source 下
渲染 loading 态。没有 [provideRxDB](/api/rx-angular/functions/provideRxDB.md) 时同样返回 `undefined` 而不抛错。
必须在注入上下文中调用。
