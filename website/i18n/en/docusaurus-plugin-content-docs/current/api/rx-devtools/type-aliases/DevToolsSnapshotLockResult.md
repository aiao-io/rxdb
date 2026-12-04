---
sidebar_label: 'DevToolsSnapshotLockResult⟨TValue⟩'
---

# DevToolsSnapshotLockResult`<TValue>`

```ts
type DevToolsSnapshotLockResult<TValue> =
  | {
      outcome: 'held';
      value: TValue;
    }
  | {
      outcome: 'lost';
    }
  | {
      outcome: 'aborted';
    };
```

Defined in: [native/native-snapshot-source.ts:43](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/native/native-snapshot-source.ts#L43)

一次锁内任务的结果。

## Type Parameters

| Type Parameter                              |
| ------------------------------------------- |
| <a id="type-parameter-tvalue"></a> `TValue` |
