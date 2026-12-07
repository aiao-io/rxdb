# Conflict

Defined in: [rxio/src/sync-contract/conflict.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/conflict.ts#L8)

冲突信息

当本地未同步的变更与远程变更针对同一实体时产生冲突

## Properties

### base? \{#base\}

```ts
base?: Record<string, unknown>;
```

Defined in: [rxio/src/sync-contract/conflict.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/conflict.ts#L27)

共同祖先数据（用于三方合并，可选）

---

### entityKey \{#entitykey\}

```ts
entityKey: string;
```

Defined in: [rxio/src/sync-contract/conflict.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/conflict.ts#L12)

实体键：`${namespace}:${entity}:${entityId}`

---

### local \{#local\}

```ts
local: IRxDBChange;
```

Defined in: [rxio/src/sync-contract/conflict.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/conflict.ts#L17)

本地变更

---

### remote \{#remote\}

```ts
remote: IRxDBChange;
```

Defined in: [rxio/src/sync-contract/conflict.ts:22](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/conflict.ts#L22)

远程变更
