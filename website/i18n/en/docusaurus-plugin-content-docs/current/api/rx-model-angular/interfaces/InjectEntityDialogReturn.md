---
sidebar_label: 'InjectEntityDialogReturn⟨TResult, TData⟩'
---

# InjectEntityDialogReturn`<TResult, TData>`

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:168](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L168)

InjectEntityDialogReturn 的控制器与响应式快照。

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

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:169](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L169)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: Signal<EntityDialogSnapshot<TResult, TData>>;
```

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:170](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L170)
