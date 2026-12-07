---
sidebar_label: 'UseQueryTableResult⟨T⟩'
---

# UseQueryTableResult`<T>`

Defined in: [rxio-model-vue/src/headless.ts:180](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L180)

UseQueryTableResult 的控制器与响应式快照。

## Type Parameters

| Type Parameter                                                                                                     | Default type                                                           |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-vue/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-vue/type-aliases/EntityInstance.md) |

## Properties

### controller \{#controller\}

```ts
readonly controller: QueryTableController<T>;
```

Defined in: [rxio-model-vue/src/headless.ts:181](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L181)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: ShallowRef<QueryTableSnapshot<T>>;
```

Defined in: [rxio-model-vue/src/headless.ts:182](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L182)
