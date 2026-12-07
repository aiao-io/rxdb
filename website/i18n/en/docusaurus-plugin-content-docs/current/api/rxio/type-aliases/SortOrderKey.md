# SortOrderKey

```ts
type SortOrderKey = string;
```

Defined in: [rxio/src/sortable/sortable.interface.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sortable/sortable.interface.ts#L44)

手动排序键

## Remarks

由 `@aiao/utils` 默认字母表生成的分数索引键，按码点字典序比较（大小写敏感）。
是普通 `string` 别名而不是品牌类型：树实体要用它组合出 `SortOrderKey | null`，
品牌类型会让既有的字符串赋值全部失配。
