# BranchMaterializationPage

Defined in: [rxio/src/sync-contract/branch-materialization-source.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/branch-materialization-source.ts#L42)

已经落进 staging 的一页；`pageIndex` 是它落库时拿到的页序。

## Extends

- [`BranchMaterializationPagePayload`](/api/rxio/interfaces/BranchMaterializationPagePayload.md)

## Properties

### fingerprint \{#fingerprint\}

```ts
readonly fingerprint: string;
```

Defined in: [rxio/src/sync-contract/branch-materialization-source.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/branch-materialization-source.ts#L38)

[branchMaterializationPageFingerprint](/api/rxio/functions/branchMaterializationPageFingerprint.md) 对 `payload` 算出的值

#### Inherited from

[`BranchMaterializationPagePayload`](/api/rxio/interfaces/BranchMaterializationPagePayload.md).[`fingerprint`](/api/rxio/interfaces/BranchMaterializationPagePayload.md#fingerprint)

---

### pageIndex \{#pageindex\}

```ts
readonly pageIndex: number;
```

Defined in: [rxio/src/sync-contract/branch-materialization-source.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/branch-materialization-source.ts#L44)

从 0 起的密集页序

---

### payload \{#payload\}

```ts
readonly payload: Record<string, unknown>;
```

Defined in: [rxio/src/sync-contract/branch-materialization-source.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/branch-materialization-source.ts#L35)

这一页的内容；只能含 JSON 可表达的值，落库后原样读回

#### Inherited from

[`BranchMaterializationPagePayload`](/api/rxio/interfaces/BranchMaterializationPagePayload.md).[`payload`](/api/rxio/interfaces/BranchMaterializationPagePayload.md#payload)
