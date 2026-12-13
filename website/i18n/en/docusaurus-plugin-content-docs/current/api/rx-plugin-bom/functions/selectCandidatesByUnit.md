# selectCandidatesByUnit()

```ts
function selectCandidatesByUnit(candidates, unit): number[];
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:162](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L162)

按序列号选出命中的候选下标（AC#6 判定）：`unit` 给定时返回命中的候选下标；
未给时返回**全部**候选下标——消费方按「多于一个候选」标 `unresolved` 并列候选，
需要完整结构的消费方（MRP 导出 / 成本卷算）一律拒绝，不得擅自挑。

## Parameters

| Parameter    | Type                    |
| ------------ | ----------------------- |
| `candidates` | `object`[]              |
| `unit`       | `number` \| `undefined` |

## Returns

`number`[]
