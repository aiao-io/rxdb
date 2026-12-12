---
sidebar_label: 'RxDBProviderSet⟨T⟩'
---

# RxDBProviderSet`<T>`

Defined in: [rx-react/src/rx-react.tsx:58](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/rx-react.tsx#L58)

一组相互隔离的 RxDB Provider 与读取 hook。

## Type Parameters

| Type Parameter                                                                |
| ----------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rx/classes/RxDB.md) |

## Properties

### RxDBProvider \{#rxdbprovider\}

```ts
RxDBProvider: RxDBProviderType<T>;
```

Defined in: [rx-react/src/rx-react.tsx:60](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/rx-react.tsx#L60)

与 `useRxDB` 共享 context 的 Provider 组件。

---

### useHasRxDBProvider \{#usehasrxdbprovider\}

```ts
useHasRxDBProvider: () => boolean;
```

Defined in: [rx-react/src/rx-react.tsx:66](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/rx-react.tsx#L66)

组件树中有没有本套的 Provider；与数据库是否就绪、是否创建失败无关。

#### Returns

`boolean`

---

### useRxDB \{#userxdb\}

```ts
useRxDB: UseRxDB<T>;
```

Defined in: [rx-react/src/rx-react.tsx:62](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/rx-react.tsx#L62)

读取显式传入或 context 中的数据库实例；未就绪时抛错。

---

### useRxDBOptional \{#userxdboptional\}

```ts
useRxDBOptional: UseRxDBOptional<T>;
```

Defined in: [rx-react/src/rx-react.tsx:64](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/rx-react.tsx#L64)

读取显式传入或 context 中的数据库实例；未就绪时返回 `undefined`。
