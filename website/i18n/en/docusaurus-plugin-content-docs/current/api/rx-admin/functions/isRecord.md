# isRecord()

```ts
function isRecord(value): value is UnknownRecord;
```

Defined in: [preferences/merge.ts:32](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/merge.ts#L32)

判断是否为普通对象。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 任意值。    |

## Returns

`value is UnknownRecord`

是普通对象（非 null、非数组）。
