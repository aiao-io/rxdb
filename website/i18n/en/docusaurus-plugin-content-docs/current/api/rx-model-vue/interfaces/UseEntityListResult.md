---
sidebar_label: 'UseEntityListResult⟨T⟩'
---

# UseEntityListResult`<T>`

Defined in: [packages/rx-model-vue/src/headless.ts:69](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L69)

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

Defined in: [packages/rx-model-vue/src/headless.ts:70](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L70)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: ShallowRef<EntityListSnapshot<T>>;
```

Defined in: [packages/rx-model-vue/src/headless.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L71)
