---
sidebar_label: 'InjectQueryBuilderReturn⟨T⟩'
---

# InjectQueryBuilderReturn`<T>`

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:104](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L104)

InjectQueryBuilderReturn 的控制器与响应式快照。

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Properties

### controller \{#controller\}

```ts
readonly controller: QueryBuilderController<T>;
```

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:105](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L105)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: Signal<QueryBuilderSnapshot<T>>;
```

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:106](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L106)
