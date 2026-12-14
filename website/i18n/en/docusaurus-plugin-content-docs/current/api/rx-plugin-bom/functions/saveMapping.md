# saveMapping()

```ts
function saveMapping(
  adapter,
  input
): Promise<{
  mapId: string;
}>;
```

Defined in: [rx-plugin-bom/src/resolve/bom-map-api.ts:6](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/resolve/bom-map-api.ts#L6)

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
