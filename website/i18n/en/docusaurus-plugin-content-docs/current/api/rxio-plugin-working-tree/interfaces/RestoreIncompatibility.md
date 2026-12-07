# RestoreIncompatibility

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:117](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L117)

首个不兼容节点的稳定描述（FR-050）。

## Remarks

四样缺一不可：没有 `commitId` 用户不知道查哪个节点；没有 `direction` 不知道该看 `patch`
还是 `inversePatch`；没有 `namespace` / `entity` 不知道是哪张表；没有 `manifest` 不知道
该升客户端还是该降数据。

**不带 patch 内容。** 这个对象会进日志与上报，而 patch 里可能躺着加密列的密文（FR-043）。

## Properties

### commitId \{#commitid\}

```ts
readonly commitId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:119](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L119)

重放顺序上**第一个**不兼容的 commit id

---

### direction \{#direction\}

```ts
readonly direction: "reverse";
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:122](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L122)

这一步的重放方向，见 [RestoreReplayDirection](/api/rxio-plugin-working-tree/type-aliases/RestoreReplayDirection.md)

---

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:128](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L128)

该 ChangeSet 的目标实体名

---

### manifest \{#manifest\}

```ts
readonly manifest: RestoreVersionManifest;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:131](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L131)

版本 manifest，见 [RestoreVersionManifest](/api/rxio-plugin-working-tree/interfaces/RestoreVersionManifest.md)

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:125](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L125)

该 ChangeSet 的目标实体命名空间
