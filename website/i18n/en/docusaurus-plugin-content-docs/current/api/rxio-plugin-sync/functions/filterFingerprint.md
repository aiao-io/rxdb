# filterFingerprint()

```ts
function filterFingerprint(filter): string;
```

Defined in: [rxio-plugin-sync/src/scoped-sync.ts:332](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/scoped-sync.ts#L332)

实体同步规则的指纹：规则变了，分区进度要重建

## Parameters

| Parameter | Type                                                              | Description                            |
| --------- | ----------------------------------------------------------------- | -------------------------------------- |
| `filter`  | [`RuleGroup`](/api/rxio/type-aliases/RuleGroup.md) \| `undefined` | 实体同步规则；没有规则时为 `undefined` |

## Returns

`string`

没有规则时为 `'all'`，否则是规范化 JSON 的 FNV-1a 64 位摘要
