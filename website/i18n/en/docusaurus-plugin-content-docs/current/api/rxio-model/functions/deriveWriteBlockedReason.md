# deriveWriteBlockedReason()

```ts
function deriveWriteBlockedReason(metadata, context?): EntityWriteBlockedReason | undefined;
```

Defined in: [rxio-model/src/entity-capabilities.ts:208](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-capabilities.ts#L208)

整个实体的写入口为什么都关着（US-029 AC#20）：界面据此给出可读的原因

## Parameters

| Parameter  | Type                                                                                        | Description                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md), `"permissions"`&gt; | 实体元数据（只读其中的 `permissions`）                                                            |
| `context?` | [`EntityCapabilityContext`](/api/rxio-model/interfaces/EntityCapabilityContext.md)          | 实例侧上下文，见 [EntityCapabilityContext](/api/rxio-model/interfaces/EntityCapabilityContext.md) |

## Returns

\| [`EntityWriteBlockedReason`](/api/rxio-model/type-aliases/EntityWriteBlockedReason.md)
\| `undefined`

只读实例为 `'read-only-instance'`；有规则形式的操作而快照没传或未取到为 `'grants-unknown'`；否则 `undefined`
