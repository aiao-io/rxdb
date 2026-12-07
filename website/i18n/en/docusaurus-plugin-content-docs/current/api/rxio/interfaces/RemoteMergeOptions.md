# RemoteMergeOptions

Defined in: [rxio/src/rxio-adapter.ts:964](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L964)

[RxDBAdapterRemoteBase.mergeChanges](/api/rxio/classes/RxDBAdapterRemoteBase.md#mergechanges) 的可选项

## Properties

### deferredForeignKeys? \{#deferredforeignkeys\}

```ts
readonly deferredForeignKeys?: readonly RemoteDeferredForeignKey[];
```

Defined in: [rxio/src/rxio-adapter.ts:971](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L971)

先写空、同一请求里再补写的外键属性

#### Remarks

只发给声明了 [RxDBAdapterRemoteBase.supportsDeferredForeignKeys](/api/rxio/classes/RxDBAdapterRemoteBase.md#supportsdeferredforeignkeys) 的适配器，且只在本批确有要补写的值时才带。
