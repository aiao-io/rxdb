---
sidebar_label: 'InjectEntityListReturn⟨T⟩'
---

# InjectEntityListReturn`<T>`

Defined in: [rxio-model-angular/src/headless/bindings.ts:121](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/headless/bindings.ts#L121)

InjectEntityListReturn 的控制器与响应式快照。

## Type Parameters

| Type Parameter                                                                                                         | Default type                                                               |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) |

## Properties

### controller \{#controller\}

```ts
readonly controller: EntityListController<T>;
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:122](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/headless/bindings.ts#L122)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: Signal<EntityListSnapshot<T>>;
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:123](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/headless/bindings.ts#L123)
