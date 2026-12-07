# ReorderToGroupEnd

Defined in: [rxio/src/sortable/sortable.interface.ts:91](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sortable/sortable.interface.ts#L91)

重排目标：追加到某个排序域的末尾

## Remarks

`group` 给出目标排序域的分组字段取值，键集合必须恰好等于声明的分组字段：
整表排序为 `{}`，`groupBy: ['categoryId']` 为 `{ categoryId }`（NULL 组写 `null`）。
目标组与行当前所在组不同即跨组移动，同时改写分组字段与 `sortOrder`。

## Properties

### group \{#group\}

```ts
group: Readonly<Record<string, unknown>>;
```

Defined in: [rxio/src/sortable/sortable.interface.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sortable/sortable.interface.ts#L93)

目标排序域的分组字段取值；整表排序为 `{}`
