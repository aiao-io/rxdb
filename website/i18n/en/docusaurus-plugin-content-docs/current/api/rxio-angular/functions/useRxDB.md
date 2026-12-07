# useRxDB()

```ts
function useRxDB(): RxDB;
```

Defined in: [rxio-angular/src/rxio.provider.ts:145](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-angular/src/rxio.provider.ts#L145)

读取当前注入器中的 RxDB 实例。

## Returns

[`RxDB`](/api/rxio/classes/RxDB.md)

已就绪的 RxDB 实例

## Throws

没有 [provideRxDB](/api/rxio-angular/functions/provideRxDB.md)、数据库尚未就绪，或创建失败时抛错

## Remarks

等价于 `inject(RxDB)`，存在的意义是与 React / Vue 的 `useRxDB()` 同名同语义。
必须在注入上下文中调用。
