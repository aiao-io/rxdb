---
sidebar_label: 'AngularHeadlessOptions⟨T⟩'
---

# AngularHeadlessOptions`<T>`

```ts
type AngularHeadlessOptions<T> = T | Signal<T> | (() => T);
```

Defined in: [rx-model-angular/src/headless/bindings.ts:38](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-angular/src/headless/bindings.ts#L38)

Angular 输入可以是普通快照、signal 或返回快照的 getter。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |
