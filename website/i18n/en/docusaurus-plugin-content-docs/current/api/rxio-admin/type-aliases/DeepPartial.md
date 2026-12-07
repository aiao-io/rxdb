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

Defined in: [preferences/types.ts:224](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/types.ts#L224)

深部分类型：数组字段整体替换，对象字段递归。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |
