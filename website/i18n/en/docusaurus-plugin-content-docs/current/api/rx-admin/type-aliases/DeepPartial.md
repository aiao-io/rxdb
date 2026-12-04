---
sidebar_label: 'DeepPartial⟨T⟩'
---

# DeepPartial`<T>`

```ts
type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[] ? T[K]
  : T[K] extends object ? DeepPartial<T[K]>
  : T[K];
};
```

Defined in: [preferences/types.ts:224](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/types.ts#L224)

深部分类型：数组字段整体替换，对象字段递归。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |
