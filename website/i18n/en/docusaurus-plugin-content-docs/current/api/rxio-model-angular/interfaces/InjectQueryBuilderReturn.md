---
sidebar_label: 'InjectQueryBuilderReturn⟨T⟩'
---

# InjectQueryBuilderReturn`<T>`

Defined in: [rxio-model-angular/src/headless/bindings.ts:104](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/headless/bindings.ts#L104)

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

Defined in: [rxio-model-angular/src/headless/bindings.ts:105](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/headless/bindings.ts#L105)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: Signal<QueryBuilderSnapshot<T>>;
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/headless/bindings.ts#L106)
