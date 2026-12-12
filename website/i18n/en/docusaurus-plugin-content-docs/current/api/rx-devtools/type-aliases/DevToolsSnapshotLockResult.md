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

Defined in: [rx-devtools/src/native/native-snapshot-source.ts:43](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/native/native-snapshot-source.ts#L43)

一次锁内任务的结果。

## Type Parameters

| Type Parameter                              |
| ------------------------------------------- |
| <a id="type-parameter-tvalue"></a> `TValue` |
