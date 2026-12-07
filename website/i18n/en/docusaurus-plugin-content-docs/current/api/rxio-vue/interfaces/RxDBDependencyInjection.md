---
sidebar_label: 'RxDBDependencyInjection⟨T⟩'
---

# RxDBDependencyInjection`<T>`

Defined in: [rxio-vue/src/rxio-vue.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-vue/src/rxio-vue.ts#L43)

[makeRxDBDependencyInjector](/api/rxio-vue/functions/makeRxDBDependencyInjector.md) 产出的一组互相隔离的 provider / injector。

## Type Parameters

| Type Parameter                                                                  |
| ------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rxio/classes/RxDB.md) |

## Properties

### injectRxDB \{#injectrxdb\}

```ts
injectRxDB: () => T | undefined;
```

Defined in: [rxio-vue/src/rxio-vue.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-vue/src/rxio-vue.ts#L47)

注入当前已就绪的数据库实例；无 provider 或未就绪时返回 `undefined`。

#### Returns

`T` \| `undefined`

---

### injectRxDBRef \{#injectrxdbref\}

```ts
injectRxDBRef: (quiet?) =>
  | Readonly<Ref<T | undefined, T | undefined>>
  | undefined;
```

Defined in: [rxio-vue/src/rxio-vue.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-vue/src/rxio-vue.ts#L49)

注入数据库的响应式引用；无 provider 时返回 `undefined`，`quiet` 为真时不告警。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `quiet?`  | `boolean` |

#### Returns

\| `Readonly`&lt;`Ref`&lt;`T` \| `undefined`, `T` \| `undefined`&gt;&gt;
\| `undefined`

---

### provideRxDB \{#providerxdb\}

```ts
provideRxDB: (db) => void;
```

Defined in: [rxio-vue/src/rxio-vue.ts:45](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-vue/src/rxio-vue.ts#L45)

在当前组件上提供数据库，供其后代注入。

#### Parameters

| Parameter | Type                                                              |
| --------- | ----------------------------------------------------------------- |
| `db`      | [`RxDBInput`](/api/rxio-vue/type-aliases/RxDBInput.md)&lt;`T`&gt; |

#### Returns

`void`
