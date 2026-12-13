---
sidebar_label: 'UseQueryTableResult⟨T⟩'
---

# UseQueryTableResult`<T>`

Defined in: [packages/rx-model-vue/src/headless.ts:180](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L180)

UseQueryTableResult 的控制器与响应式快照。

## Type Parameters

| Type Parameter                                                                                                   | Default type                                                         |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model-vue/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model-vue/type-aliases/EntityInstance.md) |

## Properties

### controller \{#controller\}

```ts
readonly controller: QueryTableController<T>;
```

Defined in: [packages/rx-model-vue/src/headless.ts:181](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L181)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: ShallowRef<QueryTableSnapshot<T>>;
```

Defined in: [packages/rx-model-vue/src/headless.ts:182](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L182)
