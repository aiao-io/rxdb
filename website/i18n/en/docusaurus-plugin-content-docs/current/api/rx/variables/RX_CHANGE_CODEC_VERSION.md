# RX_CHANGE_CODEC_VERSION

```ts
const RX_CHANGE_CODEC_VERSION: 1;
```

Defined in: [rx/src/system/change-codec.ts:33](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/system/change-codec.ts#L33)

当前编/解码协议的版本号。

任何对外序列化结构（`{codecVersion, schemaVersion, type, value}`）都会带这两个版本，
与 RX\_CHANGE\_CODEC\_VERSION 不一致时一律视为不兼容、抛出
[UnsupportedRxDBChangeVersionError](/api/rx/classes/UnsupportedRxDBChangeVersionError.md)。
