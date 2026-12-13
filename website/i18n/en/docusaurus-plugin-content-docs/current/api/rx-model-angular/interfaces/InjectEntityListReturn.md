---
sidebar_label: 'InjectEntityListReturn⟨T⟩'
---

# InjectEntityListReturn`<T>`

Defined in: [rx-model-angular/src/headless/bindings.ts:121](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-angular/src/headless/bindings.ts#L121)

InjectEntityListReturn 的控制器与响应式快照。

## Type Parameters

| Type Parameter                                                                                                       | Default type                                                             |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model-angular/type-aliases/EntityInstance.md) |

## Properties

### controller \{#controller\}

```ts
readonly controller: EntityListController<T>;
```

Defined in: [rx-model-angular/src/headless/bindings.ts:122](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-angular/src/headless/bindings.ts#L122)

---

### snapshot \{#snapshot\}

```ts
readonly snapshot: Signal<EntityListSnapshot<T>>;
```

Defined in: [rx-model-angular/src/headless/bindings.ts:123](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-angular/src/headless/bindings.ts#L123)
