# deriveWriteBlockedReason()

```ts
function deriveWriteBlockedReason(metadata, context?): EntityWriteBlockedReason | undefined;
```

Defined in: [rx-model/src/entity-capabilities.ts:208](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/src/entity-capabilities.ts#L208)

整个实体的写入口为什么都关着（US-029 AC#20）：界面据此给出可读的原因

## Parameters

| Parameter  | Type                                                                                      | Description                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md), `"permissions"`&gt; | 实体元数据（只读其中的 `permissions`）                                                          |
| `context?` | [`EntityCapabilityContext`](/api/rx-model/interfaces/EntityCapabilityContext.md)          | 实例侧上下文，见 [EntityCapabilityContext](/api/rx-model/interfaces/EntityCapabilityContext.md) |

## Returns

\| [`EntityWriteBlockedReason`](/api/rx-model/type-aliases/EntityWriteBlockedReason.md)
\| `undefined`

只读实例为 `'read-only-instance'`；有规则形式的操作而快照没传或未取到为 `'grants-unknown'`；否则 `undefined`
