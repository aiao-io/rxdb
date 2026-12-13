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

Defined in: [rx-admin/src/preferences/types.ts:224](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/preferences/types.ts#L224)

深部分类型：数组字段整体替换，对象字段递归。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |
