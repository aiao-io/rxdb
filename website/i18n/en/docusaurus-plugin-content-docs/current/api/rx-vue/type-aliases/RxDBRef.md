---
sidebar_label: 'RxDBRef⟨T⟩'
---

# RxDBRef`<T>`

```ts
type RxDBRef<T> = Readonly<Ref<T | undefined>>;
```

Defined in: [rx-vue/src/rx-vue.ts:38](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-vue/src/rx-vue.ts#L38)

injector 返回的只读数据库引用；`undefined` 表示数据库尚未就绪。

## Type Parameters

| Type Parameter                                                                |
| ----------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rx/classes/RxDB.md) |
