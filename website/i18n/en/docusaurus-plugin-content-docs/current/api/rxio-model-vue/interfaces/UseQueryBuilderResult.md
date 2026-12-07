---
sidebar_label: 'UseQueryBuilderResult⟨T⟩'
---

# UseQueryBuilderResult`<T>`

Defined in: [rxio-model-vue/src/headless.ts:45](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L45)

UseQueryBuilderResult 的控制器与响应式快照。

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Properties

### controller \{#controller\}

```ts
readonly controller: QueryBuilderController<T>;
```

Defined in: [rxio-model-vue/src/headless.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L46)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: ShallowRef<QueryBuilderSnapshot<T>>;
```

Defined in: [rxio-model-vue/src/headless.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L47)
