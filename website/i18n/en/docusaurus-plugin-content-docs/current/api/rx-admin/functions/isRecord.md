# isRecord()

```ts
function isRecord(value): value is UnknownRecord;
```

Defined in: [packages/rx-admin/src/preferences/merge.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/merge.ts#L32)

判断是否为普通对象。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 任意值。    |

## Returns

`value is UnknownRecord`

是普通对象（非 null、非数组）。
