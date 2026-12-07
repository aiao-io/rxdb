---
sidebar_label: 'UseEntityDialogResult⟨TResult, TData⟩'
---

# UseEntityDialogResult`<TResult, TData>`

Defined in: [rxio-model-vue/src/headless.ts:148](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L148)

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

Defined in: [rxio-model-vue/src/headless.ts:149](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L149)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: ShallowRef<EntityDialogSnapshot<TResult, TData>>;
```

Defined in: [rxio-model-vue/src/headless.ts:150](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L150)
