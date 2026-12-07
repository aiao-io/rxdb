---
sidebar_label: 'RxDBRef⟨T⟩'
---

# RxDBRef`<T>`

```ts
type RxDBRef<T> = Readonly<Ref<T | undefined>>;
```

Defined in: [rxio-vue/src/rxio-vue.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-vue/src/rxio-vue.ts#L38)

injector 返回的只读数据库引用；`undefined` 表示数据库尚未就绪。

## Type Parameters

| Type Parameter                                                                  |
| ------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rxio/classes/RxDB.md) |
