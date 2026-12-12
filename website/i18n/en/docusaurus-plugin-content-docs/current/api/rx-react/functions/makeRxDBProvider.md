# makeRxDBProvider()

```ts
function makeRxDBProvider<T>(): RxDBProviderSet<T>;
```

Defined in: [rx-react/src/rx-react.tsx:323](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/rx-react.tsx#L323)

创建隔离的 RxDB React context 与访问 hook。

## Type Parameters

| Type Parameter                                                                |
| ----------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rx/classes/RxDB.md) |

## Returns

[`RxDBProviderSet`](/api/rx-react/interfaces/RxDBProviderSet.md)&lt;`T`&gt;

共享同一个 context 的 Provider、`useRxDB`、`useRxDBOptional` 与 `useHasRxDBProvider`。
