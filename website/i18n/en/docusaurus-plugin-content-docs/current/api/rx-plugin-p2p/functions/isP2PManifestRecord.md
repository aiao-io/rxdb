# isP2PManifestRecord()

```ts
function isP2PManifestRecord(value): value is P2PManifestRecord;
```

Defined in: [packages/rx-plugin-p2p/src/manifest.ts:103](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/manifest.ts#L103)

判断一条同步行是否符合清单的内容寻址规则。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

## Returns

`value is P2PManifestRecord`

## Remarks

同步来的行可能来自旧版本或被篡改；选源前必须先过这一关，否则一行畸形的 `chunkHashes`
就能让整个文件下载不成。
