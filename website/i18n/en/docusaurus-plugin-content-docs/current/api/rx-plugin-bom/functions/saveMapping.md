# saveMapping()

```ts
function saveMapping(
  adapter,
  input
): Promise<{
  mapId: string;
}>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map-api.ts:6](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map-api.ts#L6)

按需加载映射保存实现，校验与写入仍由同一领域入口处理。

## Parameters

| Parameter | Type                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                       |
| `input`   | [`MappingSaveInput`](/api/rx-plugin-bom/interfaces/MappingSaveInput.md) |

## Returns

`Promise`&lt;\{
`mapId`: `string`;
\}&gt;
