# DevToolsProtocolHelloPayload

Defined in: [rx-devtools/src/v2/wire.ts:109](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/v2/wire.ts#L109)

`PROTOCOL_HELLO` 载荷。

## Properties

### supportedVersions \{#supportedversions\}

```ts
readonly supportedVersions: readonly number[];
```

Defined in: [rx-devtools/src/v2/wire.ts:111](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/v2/wire.ts#L111)

非空、严格降序、去重、≤ 8 项，每项 1–255。
