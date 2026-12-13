# effectiveDomainsOverlap()

```ts
function effectiveDomainsOverlap(a, b): object;
```

Defined in: [packages/rx-plugin-bom/src/resolve/unit-lot.ts:135](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L135)

两个有效域是否重叠（三维**同时**相交才算重叠，AC#5）。

## Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `a`       | [`EffectiveDomain`](/api/rx-plugin-bom/interfaces/EffectiveDomain.md) |
| `b`       | [`EffectiveDomain`](/api/rx-plugin-bom/interfaces/EffectiveDomain.md) |

## Returns

`object`

### detail

```ts
detail: string;
```

### overlap

```ts
overlap: boolean;
```

## Remarks

日期按半开 `[from, to)` 比较（ISO 文本语义），序列按闭区间、批次按集合相交。
`detail` 恒给出三维的两侧区间描述（相交与否都如实描述两侧），供错误消息与
触发器消息拼装：`日期 [A) ∩ [B)、序列 [A] ∩ [B]、批次 {A} ∩ 全部` 形态。
