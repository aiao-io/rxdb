# DevToolsProtocolHelloPayload

Defined in: [v2/wire.ts:109](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/wire.ts#L109)

`PROTOCOL_HELLO` 载荷。

## Properties

### supportedVersions \{#supportedversions\}

```ts
readonly supportedVersions: readonly number[];
```

Defined in: [v2/wire.ts:111](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/wire.ts#L111)

非空、严格降序、去重、≤ 8 项，每项 1–255。
