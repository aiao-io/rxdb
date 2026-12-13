# RowCapabilities

Defined in: [packages/rx-model/src/entity-capabilities.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-capabilities.ts#L73)

一行能不能编辑、能不能删除，不能时的原因

## Properties

### canDelete \{#candelete\}

```ts
readonly canDelete: boolean;
```

Defined in: [packages/rx-model/src/entity-capabilities.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-capabilities.ts#L77)

这一行可删除

---

### canEdit \{#canedit\}

```ts
readonly canEdit: boolean;
```

Defined in: [packages/rx-model/src/entity-capabilities.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-capabilities.ts#L75)

这一行可编辑；否则行只读、详情以查看模式打开

---

### deleteReason? \{#deletereason\}

```ts
readonly deleteReason?: CapabilityDeniedReason;
```

Defined in: [packages/rx-model/src/entity-capabilities.ts:81](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-capabilities.ts#L81)

不可删除的原因；可删除时没有

---

### editReason? \{#editreason\}

```ts
readonly editReason?: CapabilityDeniedReason;
```

Defined in: [packages/rx-model/src/entity-capabilities.ts:79](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-capabilities.ts#L79)

不可编辑的原因；可编辑时没有
