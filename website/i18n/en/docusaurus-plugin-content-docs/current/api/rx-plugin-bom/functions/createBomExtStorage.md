# createBomExtStorage()

```ts
function createBomExtStorage(options): readonly EntityStorageOverride[];
```

Defined in: [rx-plugin-bom/src/ext-storage.ts:63](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/ext-storage.ts#L63)

构造独立、冻结的三作用域存储声明，不修改 BOM 实体类。

## Parameters

| Parameter | Type                                                                            |
| --------- | ------------------------------------------------------------------------------- |
| `options` | [`BomExtStorageOptions`](/api/rx-plugin-bom/interfaces/BomExtStorageOptions.md) |

## Returns

readonly [`EntityStorageOverride`](/api/rx/interfaces/EntityStorageOverride.md)[]
