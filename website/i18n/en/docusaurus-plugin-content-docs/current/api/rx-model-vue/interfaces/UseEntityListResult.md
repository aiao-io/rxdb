---
sidebar_label: 'UseEntityListResult⟨T⟩'
---

# UseEntityListResult`<T>`

Defined in: [rx-model-vue/src/headless.ts:69](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-vue/src/headless.ts#L69)

UseEntityListResult 的控制器与响应式快照。

## Type Parameters

| Type Parameter                                                                                                   | Default type                                                         |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model-vue/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model-vue/type-aliases/EntityInstance.md) |

## Properties

### controller \{#controller\}

```ts
readonly controller: EntityListController<T>;
```

Defined in: [rx-model-vue/src/headless.ts:70](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-vue/src/headless.ts#L70)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: ShallowRef<EntityListSnapshot<T>>;
```

Defined in: [rx-model-vue/src/headless.ts:71](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-vue/src/headless.ts#L71)
