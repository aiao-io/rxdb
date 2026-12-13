# RemoteMergeOptions

Defined in: [packages/rx/src/rx-adapter.ts:964](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L964)

[AiaoRxAdapterRemoteBase.mergeChanges](/api/rx/classes/AiaoRxAdapterRemoteBase.md#mergechanges) 的可选项

## Properties

### deferredForeignKeys? \{#deferredforeignkeys\}

```ts
readonly deferredForeignKeys?: readonly RemoteDeferredForeignKey[];
```

Defined in: [packages/rx/src/rx-adapter.ts:971](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L971)

先写空、同一请求里再补写的外键属性

#### Remarks

只发给声明了 [AiaoRxAdapterRemoteBase.supportsDeferredForeignKeys](/api/rx/classes/AiaoRxAdapterRemoteBase.md#supportsdeferredforeignkeys) 的适配器，且只在本批确有要补写的值时才带。
