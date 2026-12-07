---
sidebar_label: 'ProviderProps⟨T⟩'
---

# ProviderProps`<T>`

Defined in: [rxio-react/src/rxio-react.tsx:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-react/src/rxio-react.tsx#L41)

[RxDBProvider](/api/rxio-react/variables/RxDBProvider.md) 的 props。

## Remarks

RRE-008：`db` 是**必填**。早先声明为可选，`<RxDBProvider>` 因此能合法编译，
而子树要到 `useRxDB()` 才运行时抛错，且错误文案提示「use RxDBProvider」——
用户明明正用着 Provider，提示把人指向了错误的方向。

支持异步就绪后这条依旧成立：放宽的是 `db` 的**取值**（可以是 Promise 或工厂），
不是它的**必填性**。「有 Provider 但还没就绪」由 [useRxDBOptional](/api/rxio-react/variables/useRxDBOptional.md) 表达。

## Type Parameters

| Type Parameter                                                                  |
| ------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rxio/classes/RxDB.md) |

## Properties

### children? \{#children\}

```ts
children?: ReactNode;
```

Defined in: [rxio-react/src/rxio-react.tsx:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-react/src/rxio-react.tsx#L43)

Provider 子树；未提供时渲染空节点。

---

### db \{#db\}

```ts
db: RxDBSource<T>;
```

Defined in: [rxio-react/src/rxio-react.tsx:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-react/src/rxio-react.tsx#L45)

数据库实例、Promise，或返回二者之一的工厂。
