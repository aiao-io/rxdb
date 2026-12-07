# DevToolsProviderLimits

Defined in: [provider/descriptor.ts:78](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/descriptor.ts#L78)

provider 声明的资源限制。

## Properties

### maxTransferBytes \{#maxtransferbytes\}

```ts
readonly maxTransferBytes: number;
```

Defined in: [provider/descriptor.ts:80](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/descriptor.ts#L80)

单次 transfer 的最大字节数；0～1 GiB 的非负 safe integer。
