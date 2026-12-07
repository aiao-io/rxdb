---
sidebar_label: 'UseEntityListResult⟨T⟩'
---

# UseEntityListResult`<T>`

Defined in: [rxio-model-vue/src/headless.ts:69](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L69)

UseEntityListResult 的控制器与响应式快照。

## Type Parameters

| Type Parameter                                                                                                     | Default type                                                           |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-vue/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-vue/type-aliases/EntityInstance.md) |

## Properties

### controller \{#controller\}

```ts
readonly controller: EntityListController<T>;
```

Defined in: [rxio-model-vue/src/headless.ts:70](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L70)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: ShallowRef<EntityListSnapshot<T>>;
```

Defined in: [rxio-model-vue/src/headless.ts:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L71)
