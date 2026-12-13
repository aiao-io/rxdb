---
sidebar_label: 'AiaoRxRef⟨T⟩'
---

# AiaoRxRef`<T>`

```ts
type AiaoRxRef<T> = Readonly<Ref<T | undefined>>;
```

Defined in: [packages/rx-vue/src/rx-vue.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-vue/src/rx-vue.ts#L38)

injector 返回的只读数据库引用；`undefined` 表示数据库尚未就绪。

## Type Parameters

| Type Parameter                                                                    |
| --------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`AiaoRx`](/api/rx/classes/AiaoRx.md) |
