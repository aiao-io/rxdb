---
sidebar_label: 'AngularHeadlessOptions⟨T⟩'
---

# AngularHeadlessOptions`<T>`

```ts
type AngularHeadlessOptions<T> = T | Signal<T> | (() => T);
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:38](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/headless/bindings.ts#L38)

Angular 输入可以是普通快照、signal 或返回快照的 getter。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |
