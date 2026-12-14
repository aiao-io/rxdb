# unitIntervalOverlaps()

```ts
function unitIntervalOverlaps(a, b): boolean;
```

Defined in: [rx-plugin-bom/src/resolve/unit-lot.ts:110](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L110)

两个序列闭区间是否相交（NULL 侧视作 1 / 无上界）。

## Parameters

| Parameter | Type                                       |
| --------- | ------------------------------------------ |
| `a`       | \[`number` \| `null`, `number` \| `null`\] |
| `b`       | \[`number` \| `null`, `number` \| `null`\] |

## Returns

`boolean`

## Remarks

闭区间相交：`aFrom ≤ bTo 且 bFrom ≤ aTo`；#136 / #137 恰好相邻不相交（AC#1）。
