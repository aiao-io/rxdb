# createBomExtStorage()

```ts
function createBomExtStorage(options): readonly EntityStorageOverride[];
```

Defined in: [packages/rx-plugin-bom/src/ext-storage.ts:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/ext-storage.ts#L63)

构造独立、冻结的三作用域存储声明，不修改 BOM 实体类。

## Parameters

| Parameter | Type                                                                            |
| --------- | ------------------------------------------------------------------------------- |
| `options` | [`BomExtStorageOptions`](/api/rx-plugin-bom/interfaces/BomExtStorageOptions.md) |

## Returns

readonly [`EntityStorageOverride`](/api/rx/interfaces/EntityStorageOverride.md)[]
