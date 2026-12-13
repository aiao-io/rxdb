# deriveEntityCapabilities()

```ts
function deriveEntityCapabilities(metadata, context?): EntityCapabilities;
```

Defined in: [packages/rx-model/src/entity-capabilities.ts:156](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-capabilities.ts#L156)

由实体元数据派生界面能力

## Parameters

| Parameter  | Type                                                                             | Description                                                                                     |
| ---------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `metadata` | `Declared`                                                                       | 实体元数据（只读其中的 `permissions` 与 `access`）                                              |
| `context?` | [`EntityCapabilityContext`](/api/rx-model/interfaces/EntityCapabilityContext.md) | 实例侧上下文，见 [EntityCapabilityContext](/api/rx-model/interfaces/EntityCapabilityContext.md) |

## Returns

[`EntityCapabilities`](/api/rx-model/interfaces/EntityCapabilities.md)

三项能力；未声明的操作按 `'both'` 计，即可用

## Example

```typescript
const { canCreate, canEdit, canDelete } = deriveEntityCapabilities(getEntityMetadata(Invoice), {
  readOnly: rx.readOnly,
  grants: rx.grants.snapshot
});
```
