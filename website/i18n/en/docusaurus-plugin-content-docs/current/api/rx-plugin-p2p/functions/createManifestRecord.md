# createManifestRecord()

```ts
function createManifestRecord(manifest, options): P2PManifestRecord;
```

Defined in: [packages/rx-plugin-p2p/src/manifest.ts:112](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/manifest.ts#L112)

由认证身份生成持有声明，调用方不能自报其它 holderId。

## Parameters

| Parameter           | Type                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `manifest`          | [`P2PFileManifest`](/api/rx-plugin-p2p/interfaces/P2PFileManifest.md)                                 |
| `options`           | \{ `now?`: `number`; `principal`: [`P2PPrincipal`](/api/rx-plugin-p2p/interfaces/P2PPrincipal.md); \} |
| `options.now?`      | `number`                                                                                              |
| `options.principal` | [`P2PPrincipal`](/api/rx-plugin-p2p/interfaces/P2PPrincipal.md)                                       |

## Returns

[`P2PManifestRecord`](/api/rx-plugin-p2p/interfaces/P2PManifestRecord.md)

## Throws

RangeError `now` 不是非负安全整数

## Throws

TypeError 清单不符合内容寻址规则
