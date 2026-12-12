# snapshotEntityStorage()

```ts
function snapshotEntityStorage(declarations, entities, isSystemEntity): readonly EntityStorageOverride[];
```

Defined in: [rx/src/entity/storage-override.ts:89](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/storage-override.ts#L89)

校验并冻结实例级存储声明，拒绝系统表、未注册目标与逻辑约束覆盖。

## Parameters

| Parameter        | Type                                                                              |
| ---------------- | --------------------------------------------------------------------------------- |
| `declarations`   | readonly [`EntityStorageOverride`](/api/rx/interfaces/EntityStorageOverride.md)[] |
| `entities`       | readonly [`EntityType`](/api/rx/type-aliases/EntityType.md)[]                     |
| `isSystemEntity` | (`entity`) => `boolean`                                                           |

## Returns

readonly [`EntityStorageOverride`](/api/rx/interfaces/EntityStorageOverride.md)[]
