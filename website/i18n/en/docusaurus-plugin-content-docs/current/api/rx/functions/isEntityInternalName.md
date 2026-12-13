# isEntityInternalName()

```ts
function isEntityInternalName(key): boolean;
```

Defined in: [packages/rx/src/entity/entity.utils.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity.utils.ts#L30)

判断字段名是否是内部保留字段
包括基类字段、私有字段和以下划线开头的字段

## Parameters

| Parameter | Type     | Description    |
| --------- | -------- | -------------- |
| `key`     | `string` | 要检查的字段名 |

## Returns

`boolean`

如果是内部保留字段则返回true，否则返回false
