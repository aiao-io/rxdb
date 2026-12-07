---
sidebar_label: 'RxDBRef⟨T⟩'
---

# RxDBRef`<T>`

```ts
type RxDBRef<T> = Readonly<Ref<T | undefined>>;
```

Defined in: [rxio-vue/src/rxio-vue.ts:38](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-vue/src/rxio-vue.ts#L38)

injector 返回的只读数据库引用；`undefined` 表示数据库尚未就绪。

## Type Parameters

| Type Parameter                                                                  |
| ------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rxio/classes/RxDB.md) |
