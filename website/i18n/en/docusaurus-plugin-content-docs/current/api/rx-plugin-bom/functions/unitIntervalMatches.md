# unitIntervalMatches()

```ts
function unitIntervalMatches(unitFrom, unitTo, unit): boolean;
```

Defined in: [packages/rx-plugin-bom/src/resolve/unit-lot.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/unit-lot.ts#L80)

序列号是否落在闭区间 `[unitFrom, unitTo]` 内（NULL 侧无界）。

## Parameters

| Parameter  | Type                    | Description                                           |
| ---------- | ----------------------- | ----------------------------------------------------- |
| `unitFrom` | `number` \| `null`      | 区间下界；NULL = 从 1 起                              |
| `unitTo`   | `number` \| `null`      | 区间上界；NULL = 无上界                               |
| `unit`     | `number` \| `undefined` | 查询序列号；未给 = 不按序列过滤（恒真，交给候选判定） |

## Returns

`boolean`

unit 未给恒 true；否则按闭区间判定
