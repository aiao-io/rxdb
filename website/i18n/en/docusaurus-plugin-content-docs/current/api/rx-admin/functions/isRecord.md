# isRecord()

```ts
function isRecord(value): value is UnknownRecord;
```

Defined in: [rx-admin/src/preferences/merge.ts:32](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/merge.ts#L32)

判断是否为普通对象。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 任意值。    |

## Returns

`value is UnknownRecord`

是普通对象（非 null、非数组）。
