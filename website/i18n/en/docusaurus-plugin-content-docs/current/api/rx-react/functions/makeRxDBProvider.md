# makeRxDBProvider()

```ts
function makeRxDBProvider<T>(): RxDBProviderSet<T>;
```

Defined in: [rx-react/src/rx-react.tsx:323](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/rx-react/src/rx-react.tsx#L323)

创建隔离的 RxDB React context 与访问 hook。

## Type Parameters

| Type Parameter                                                                |
| ----------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rx/classes/RxDB.md) |

## Returns

[`RxDBProviderSet`](/api/rx-react/interfaces/RxDBProviderSet.md)&lt;`T`&gt;

共享同一个 context 的 Provider、`useRxDB`、`useRxDBOptional` 与 `useHasRxDBProvider`。
