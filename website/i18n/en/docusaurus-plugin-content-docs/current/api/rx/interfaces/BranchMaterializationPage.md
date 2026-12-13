# BranchMaterializationPage

Defined in: [packages/rx/src/sync-contract/branch-materialization-source.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/branch-materialization-source.ts#L42)

已经落进 staging 的一页；`pageIndex` 是它落库时拿到的页序。

## Extends

- [`BranchMaterializationPagePayload`](/api/rx/interfaces/BranchMaterializationPagePayload.md)

## Properties

### fingerprint \{#fingerprint\}

```ts
readonly fingerprint: string;
```

Defined in: [packages/rx/src/sync-contract/branch-materialization-source.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/branch-materialization-source.ts#L38)

[branchMaterializationPageFingerprint](/api/rx/functions/branchMaterializationPageFingerprint.md) 对 `payload` 算出的值

#### Inherited from

[`BranchMaterializationPagePayload`](/api/rx/interfaces/BranchMaterializationPagePayload.md).[`fingerprint`](/api/rx/interfaces/BranchMaterializationPagePayload.md#fingerprint)

---

### pageIndex \{#pageindex\}

```ts
readonly pageIndex: number;
```

Defined in: [packages/rx/src/sync-contract/branch-materialization-source.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/branch-materialization-source.ts#L44)

从 0 起的密集页序

---

### payload \{#payload\}

```ts
readonly payload: Record<string, unknown>;
```

Defined in: [packages/rx/src/sync-contract/branch-materialization-source.ts:35](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/branch-materialization-source.ts#L35)

这一页的内容；只能含 JSON 可表达的值，落库后原样读回

#### Inherited from

[`BranchMaterializationPagePayload`](/api/rx/interfaces/BranchMaterializationPagePayload.md).[`payload`](/api/rx/interfaces/BranchMaterializationPagePayload.md#payload)
