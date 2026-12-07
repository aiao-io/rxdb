# createManifestRecord()

```ts
function createManifestRecord(manifest, options): P2PManifestRecord;
```

Defined in: [rxio-plugin-p2p/src/manifest.ts:112](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/manifest.ts#L112)

由认证身份生成持有声明，调用方不能自报其它 holderId。

## Parameters

| Parameter           | Type                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| `manifest`          | [`P2PFileManifest`](/api/rxio-plugin-p2p/interfaces/P2PFileManifest.md)                                 |
| `options`           | \{ `now?`: `number`; `principal`: [`P2PPrincipal`](/api/rxio-plugin-p2p/interfaces/P2PPrincipal.md); \} |
| `options.now?`      | `number`                                                                                                |
| `options.principal` | [`P2PPrincipal`](/api/rxio-plugin-p2p/interfaces/P2PPrincipal.md)                                       |

## Returns

[`P2PManifestRecord`](/api/rxio-plugin-p2p/interfaces/P2PManifestRecord.md)

## Throws

RangeError `now` 不是非负安全整数

## Throws

TypeError 清单不符合内容寻址规则
