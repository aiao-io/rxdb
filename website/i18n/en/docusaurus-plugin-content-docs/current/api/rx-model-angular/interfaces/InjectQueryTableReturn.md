---
sidebar_label: 'InjectQueryTableReturn⟨T⟩'
---

# InjectQueryTableReturn`<T>`

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:187](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L187)

InjectQueryTableReturn 的控制器与响应式快照。

## Type Parameters

| Type Parameter                                                                                                       | Default type                                                             |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model-angular/type-aliases/EntityInstance.md) |

## Properties

### controller \{#controller\}

```ts
readonly controller: QueryTableController<T>;
```

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:188](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L188)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: Signal<QueryTableSnapshot<T>>;
```

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:189](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L189)
