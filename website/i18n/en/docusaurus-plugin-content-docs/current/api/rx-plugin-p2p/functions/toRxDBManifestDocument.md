# toRxDBManifestDocument()

```ts
function toRxDBManifestDocument(record): Record<string, unknown>;
```

Defined in: [rx-plugin-p2p/src/discovery.ts:93](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/discovery.ts#L93)

将 wire 清单映射成 RxDB 实体行。

`EntityBase.updatedAt` 是 Date；传输协议里的 updatedAt 是 epoch milliseconds。
两种形状必须显式转换，避免把 number 直接塞进实体的日期字段。

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `record`  | [`P2PManifestRecord`](/api/rx-plugin-p2p/interfaces/P2PManifestRecord.md) |

## Returns

`Record`&lt;`string`, `unknown`&gt;
