# snapshotEntityStorage()

```ts
function snapshotEntityStorage(declarations, entities, isSystemEntity): readonly EntityStorageOverride[];
```

Defined in: [packages/rx/src/entity/storage-override.ts:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/storage-override.ts#L89)

校验并冻结实例级存储声明，拒绝系统表、未注册目标与逻辑约束覆盖。

## Parameters

| Parameter        | Type                                                                              |
| ---------------- | --------------------------------------------------------------------------------- |
| `declarations`   | readonly [`EntityStorageOverride`](/api/rx/interfaces/EntityStorageOverride.md)[] |
| `entities`       | readonly [`EntityType`](/api/rx/type-aliases/EntityType.md)[]                     |
| `isSystemEntity` | (`entity`) => `boolean`                                                           |

## Returns

readonly [`EntityStorageOverride`](/api/rx/interfaces/EntityStorageOverride.md)[]
