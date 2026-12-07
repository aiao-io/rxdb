# VersionedEntityClass

```ts
type VersionedEntityClass = 'tracked' | 'untracked';
```

Defined in: [rxio-plugin-working-tree/src/working-tree/versioned-domain.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/versioned-domain.ts#L61)

实体在版本化域中的归类

## Remarks

只有两个取值，因为「部分 tracked」表达不了：一个实体要么它的净变化能被重放，要么不能。
字段粒度的豁免由 [VersionedDomain.isUntrackedField](/api/rxio-plugin-working-tree/interfaces/VersionedDomain.md#isuntrackedfield) 负责，不在这一层。
