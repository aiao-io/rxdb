---
sidebar_label: 'UseEntityDialogResult⟨TResult, TData⟩'
---

# UseEntityDialogResult`<TResult, TData>`

Defined in: [packages/rx-model-vue/src/headless.ts:148](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L148)

UseEntityDialogResult 的控制器与响应式快照。

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-tresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-tdata"></a> `TData`     | `unknown`    |

## Properties

### controller \{#controller\}

```ts
readonly controller: EntityDialogController<TResult, TData>;
```

Defined in: [packages/rx-model-vue/src/headless.ts:149](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L149)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: ShallowRef<EntityDialogSnapshot<TResult, TData>>;
```

Defined in: [packages/rx-model-vue/src/headless.ts:150](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L150)
