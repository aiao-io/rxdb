# DevToolsProviderLimits

Defined in: [packages/rx-devtools/src/provider/descriptor.ts:78](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/descriptor.ts#L78)

provider 声明的资源限制。

## Properties

### maxTransferBytes \{#maxtransferbytes\}

```ts
readonly maxTransferBytes: number;
```

Defined in: [packages/rx-devtools/src/provider/descriptor.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/descriptor.ts#L80)

单次 transfer 的最大字节数；0～1 GiB 的非负 safe integer。
