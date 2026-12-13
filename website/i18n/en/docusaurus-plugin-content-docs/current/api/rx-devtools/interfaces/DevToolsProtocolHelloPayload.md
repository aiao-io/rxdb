# DevToolsProtocolHelloPayload

Defined in: [packages/rx-devtools/src/v2/wire.ts:109](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L109)

`PROTOCOL_HELLO` 载荷。

## Properties

### supportedVersions \{#supportedversions\}

```ts
readonly supportedVersions: readonly number[];
```

Defined in: [packages/rx-devtools/src/v2/wire.ts:111](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L111)

非空、严格降序、去重、≤ 8 项，每项 1–255。
