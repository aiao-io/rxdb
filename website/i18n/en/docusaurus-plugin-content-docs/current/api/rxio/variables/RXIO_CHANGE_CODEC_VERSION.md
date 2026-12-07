# RXIO_CHANGE_CODEC_VERSION

```ts
const RXIO_CHANGE_CODEC_VERSION: 1;
```

Defined in: [rxio/src/system/change-codec.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/change-codec.ts#L33)

当前编/解码协议的版本号。

任何对外序列化结构（`{codecVersion, schemaVersion, type, value}`）都会带这两个版本，
与 RXIO\_CHANGE\_CODEC\_VERSION 不一致时一律视为不兼容、抛出
[UnsupportedRxDBChangeVersionError](/api/rxio/classes/UnsupportedRxDBChangeVersionError.md)。
