# makeRxDBProvider()

```ts
function makeRxDBProvider<T>(): RxDBProviderSet<T>;
```

Defined in: [rxio-react/src/rxio-react.tsx:323](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-react/src/rxio-react.tsx#L323)

创建隔离的 RxDB React context 与访问 hook。

## Type Parameters

| Type Parameter                                                                  |
| ------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rxio/classes/RxDB.md) |

## Returns

[`RxDBProviderSet`](/api/rxio-react/interfaces/RxDBProviderSet.md)&lt;`T`&gt;

共享同一个 context 的 Provider、`useRxDB`、`useRxDBOptional` 与 `useHasRxDBProvider`。
