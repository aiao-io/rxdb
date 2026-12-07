# RowCapabilities

Defined in: [rxio-model/src/entity-capabilities.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-capabilities.ts#L64)

一行能不能编辑、能不能删除，不能时的原因

## Properties

### canDelete \{#candelete\}

```ts
readonly canDelete: boolean;
```

Defined in: [rxio-model/src/entity-capabilities.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-capabilities.ts#L68)

这一行可删除

---

### canEdit \{#canedit\}

```ts
readonly canEdit: boolean;
```

Defined in: [rxio-model/src/entity-capabilities.ts:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-capabilities.ts#L66)

这一行可编辑；否则行只读、详情以查看模式打开

---

### deleteReason? \{#deletereason\}

```ts
readonly deleteReason?: CapabilityDeniedReason;
```

Defined in: [rxio-model/src/entity-capabilities.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-capabilities.ts#L72)

不可删除的原因；可删除时没有

---

### editReason? \{#editreason\}

```ts
readonly editReason?: CapabilityDeniedReason;
```

Defined in: [rxio-model/src/entity-capabilities.ts:70](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-capabilities.ts#L70)

不可编辑的原因；可编辑时没有
