---
sidebar_label: 'AngularHeadlessOptions⟨T⟩'
---

# AngularHeadlessOptions`<T>`

```ts
type AngularHeadlessOptions<T> = T | Signal<T> | (() => T);
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/headless/bindings.ts#L38)

Angular 输入可以是普通快照、signal 或返回快照的 getter。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |
